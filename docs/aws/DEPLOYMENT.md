# AWS Deployment Guide

## Prerequisites

- AWS Account with appropriate permissions
- AWS CLI configured
- Node.js >= 18
- Docker (for Lambda packaging)

## Step 1: Create DynamoDB Tables

```bash
# Run the setup script
aws cloudformation create-stack \
  --stack-name banking-system-tables \
  --template-body file://cloudformation/dynamodb.yaml \
  --region us-east-1
```

Or manually create tables as documented in [DynamoDB Schema](./DYNAMODB_SCHEMA.md)

## Step 2: Create S3 Buckets

```bash
# Create upload bucket
aws s3 mb s3://banking-uploads-prod --region us-east-1

# Create reports bucket
aws s3 mb s3://banking-reports-prod --region us-east-1

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket banking-uploads-prod \
  --versioning-configuration Status=Enabled

# Block public access
aws s3api put-public-access-block \
  --bucket banking-uploads-prod \
  --public-access-block-configuration \
    "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"
```

## Step 3: Set Up IAM Roles

### Lambda Execution Role

```bash
# Create role
aws iam create-role \
  --role-name banking-lambda-execution \
  --assume-role-policy-document '{
    "Version": "2012-10-17",
    "Statement": [{
      "Effect": "Allow",
      "Principal": {"Service": "lambda.amazonaws.com"},
      "Action": "sts:AssumeRole"
    }]
  }'

# Attach policies
aws iam attach-role-policy \
  --role-name banking-lambda-execution \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole

aws iam attach-role-policy \
  --role-name banking-lambda-execution \
  --policy-arn arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess

aws iam attach-role-policy \
  --role-name banking-lambda-execution \
  --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess

aws iam attach-role-policy \
  --role-name banking-lambda-execution \
  --policy-arn arn:aws:iam::aws:policy/AmazonTextractFullAccess

aws iam attach-role-policy \
  --role-name banking-lambda-execution \
  --policy-arn arn:aws:iam::aws:policy/AmazonSNSFullAccess
```

### EC2 Role for Backend

```bash
# Create role
aws iam create-role \
  --role-name banking-ec2-role \
  --assume-role-policy-document '{
    "Version": "2012-10-17",
    "Statement": [{
      "Effect": "Allow",
      "Principal": {"Service": "ec2.amazonaws.com"},
      "Action": "sts:AssumeRole"
    }]
  }'

# Attach policies
aws iam attach-role-policy \
  --role-name banking-ec2-role \
  --policy-arn arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess

aws iam attach-role-policy \
  --role-name banking-ec2-role \
  --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess
```

## Step 4: Deploy Lambda Functions

### Email Processing Lambda

```bash
cd backend/lambda/email-processing

# Install dependencies
npm install

# Package
zip -r function.zip index.js node_modules/

# Create function
aws lambda create-function \
  --function-name email-processing-lambda \
  --runtime nodejs18.x \
  --role arn:aws:iam::YOUR_ACCOUNT_ID:role/banking-lambda-execution \
  --handler index.handler \
  --zip-file fileb://function.zip \
  --timeout 60 \
  --memory-size 256 \
  --environment Variables="{DYNAMODB_TABLE_UPLOADS=banking-uploads,DYNAMODB_TABLE_TRANSACTIONS=banking-transactions,S3_BUCKET_UPLOADS=banking-uploads-prod,SNS_TOPIC_TRANSACTIONS=arn:aws:sns:us-east-1:YOUR_ACCOUNT_ID:banking-transactions,AWS_REGION=us-east-1}" \
  --region us-east-1

# Update function (if already exists)
aws lambda update-function-code \
  --function-name email-processing-lambda \
  --zip-file fileb://function.zip \
  --region us-east-1
```

### Transaction Analysis Lambda

```bash
cd backend/lambda/transaction-analysis

npm install

zip -r function.zip index.js node_modules/

aws lambda create-function \
  --function-name transaction-analysis-lambda \
  --runtime nodejs18.x \
  --role arn:aws:iam::YOUR_ACCOUNT_ID:role/banking-lambda-execution \
  --handler index.handler \
  --zip-file fileb://function.zip \
  --timeout 300 \
  --memory-size 512 \
  --environment Variables="{DYNAMODB_TABLE_TRANSACTIONS=banking-transactions,DYNAMODB_TABLE_UPLOADS=banking-uploads,AWS_REGION=us-east-1}" \
  --region us-east-1
```

## Step 5: Configure SES

### Verify Email Address

```bash
aws ses verify-email-identity \
  --email-address noreply@banking.example.com \
  --region us-east-1

aws ses verify-domain-identity \
  --domain banking.example.com \
  --region us-east-1
```

### Configure Receipt Rules

```bash
# Create SNS topic
aws sns create-topic --name banking-emails --region us-east-1

# Get topic ARN
TOPIC_ARN=$(aws sns list-topics --region us-east-1 --query 'Topics[?TopicArn contains `banking-emails`].TopicArn' --output text)

# Create receipt rule set
aws ses create-receipt-rule-set --rule-set-name BankingRuleSet --region us-east-1

# Create receipt rule
aws ses put-receipt-rule \
  --rule-set-name BankingRuleSet \
  --rule Name=banking-rule,Enabled=true,Recipients=[banking@example.com],Actions=[{SNSAction={TopicArn=$TOPIC_ARN}}] \
  --region us-east-1

# Activate rule set
aws ses set-active-receipt-rule-set \
  --rule-set-name BankingRuleSet \
  --region us-east-1
```

## Step 6: Set Up SNS

```bash
# Create topic for transactions
aws sns create-topic \
  --name banking-transactions \
  --region us-east-1

# Get topic ARN
TRANSACTIONS_TOPIC=$(aws sns list-topics --region us-east-1 --query 'Topics[?TopicArn contains `banking-transactions`].TopicArn' --output text)

# Subscribe Lambda to topic
aws sns subscribe \
  --topic-arn $TRANSACTIONS_TOPIC \
  --protocol lambda \
  --notification-endpoint arn:aws:lambda:us-east-1:YOUR_ACCOUNT_ID:function:transaction-analysis-lambda \
  --region us-east-1

# Give SNS permission to invoke Lambda
aws lambda add-permission \
  --function-name transaction-analysis-lambda \
  --statement-id AllowSNSInvoke \
  --action lambda:InvokeFunction \
  --principal sns.amazonaws.com \
  --source-arn $TRANSACTIONS_TOPIC \
  --region us-east-1
```

## Step 7: Deploy Backend on EC2

### Launch EC2 Instance

```bash
# Get latest Ubuntu AMI
AMI_ID=$(aws ec2 describe-images \
  --owners 099720109477 \
  --filters "Name=name,Values=ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*" \
  --query 'sort_by(Images, &CreationDate)[-1].ImageId' \
  --output text)

# Launch instance
aws ec2 run-instances \
  --image-id $AMI_ID \
  --instance-type t3.medium \
  --key-name banking-system-key \
  --security-groups banking-backend-sg \
  --iam-instance-profile Name=banking-ec2-role \
  --user-data file://backend-setup.sh \
  --region us-east-1
```

### Backend Setup Script (backend-setup.sh)

```bash
#!/bin/bash
set -e

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2
sudo npm install -g pm2

# Clone repository
cd /home/ubuntu
git clone https://github.com/yourusername/banking-system.git
cd banking-system/backend

# Install dependencies
npm install

# Create .env file
sudo cp .env.example .env
# Edit .env with your configuration

# Start application with PM2
pm2 start src/server.js --name banking-backend
pm2 save
pm2 startup

# Install Nginx
sudo apt install -y nginx

# Configure Nginx (create /etc/nginx/sites-available/banking)
sudo systemctl enable nginx
sudo systemctl start nginx
```

## Step 8: Deploy Frontend on CloudFront + S3

### Build Frontend

```bash
cd frontend
npm run build
```

### Upload to S3

```bash
# Create bucket
aws s3 mb s3://banking-frontend-prod --region us-east-1

# Upload files
aws s3 sync build/ s3://banking-frontend-prod \
  --delete \
  --cache-control "max-age=31536000,public" \
  --exclude "index.html"

aws s3 cp build/index.html s3://banking-frontend-prod \
  --cache-control "max-age=0,no-cache" \
  --content-type "text/html"

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket banking-frontend-prod \
  --versioning-configuration Status=Enabled
```

### Create CloudFront Distribution

```bash
aws cloudfront create-distribution \
  --distribution-config file://cloudfront-config.json
```

### cloudfront-config.json

```json
{
  "CallerReference": "banking-system-prod",
  "Comment": "Banking System Frontend",
  "DefaultRootObject": "index.html",
  "Origins": {
    "Quantity": 1,
    "Items": [{
      "Id": "S3Origin",
      "DomainName": "banking-frontend-prod.s3.amazonaws.com",
      "S3OriginConfig": {
        "OriginAccessIdentity": ""
      }
    }]
  },
  "DefaultCacheBehavior": {
    "AllowedMethods": {
      "Quantity": 2,
      "Items": ["GET", "HEAD"]
    },
    "TargetOriginId": "S3Origin",
    "ViewerProtocolPolicy": "redirect-to-https",
    "TrustedSigners": {
      "Enabled": false,
      "Quantity": 0
    },
    "ForwardedValues": {
      "QueryString": false,
      "Cookies": { "Forward": "none" }
    },
    "MinTTL": 0
  },
  "Enabled": true
}
```

## Step 9: Set Up CloudWatch Monitoring

```bash
# Create CloudWatch Log Group
aws logs create-log-group --log-group-name /banking-system/backend

# Create CloudWatch Alarms
aws cloudwatch put-metric-alarm \
  --alarm-name banking-lambda-errors \
  --alarm-description "Lambda function errors" \
  --metric-name Errors \
  --namespace AWS/Lambda \
  --statistic Sum \
  --period 300 \
  --threshold 5 \
  --comparison-operator GreaterThanThreshold
```

## Step 10: Configure Custom Domain

```bash
# Request SSL certificate
aws acm request-certificate \
  --domain-name banking.example.com \
  --validation-method DNS

# Create Route 53 record
aws route53 create-hosted-zone \
  --name banking.example.com \
  --caller-reference $(date +%s)

# Add A record pointing to CloudFront
aws route53 change-resource-record-sets \
  --hosted-zone-id YOUR_ZONE_ID \
  --change-batch '{
    "Changes": [{
      "Action": "CREATE",
      "ResourceRecordSet": {
        "Name": "banking.example.com",
        "Type": "A",
        "AliasTarget": {
          "HostedZoneId": "Z2FDTNDATAQYW2",
          "DNSName": "YOUR_CLOUDFRONT_DOMAIN",
          "EvaluateTargetHealth": false
        }
      }
    }]
  }'
```

## Monitoring & Maintenance

### CloudWatch Logs

```bash
# View Lambda logs
aws logs tail /aws/lambda/email-processing-lambda --follow

# View backend logs
aws logs tail /banking-system/backend --follow
```

### Cost Optimization

- Use S3 Intelligent-Tiering for old files
- Set up DynamoDB autoscaling
- Use Lambda reserved concurrency
- Enable CloudFront compression

## Security Checklist

- [ ] All S3 buckets have public access blocked
- [ ] DynamoDB encryption at rest enabled
- [ ] VPC configured for EC2
- [ ] Security groups properly configured
- [ ] SSL/TLS certificates installed
- [ ] CloudTrail logging enabled
- [ ] Regular backups configured
- [ ] Secrets stored in AWS Secrets Manager

## Troubleshooting

### Lambda Timeout
```bash
# Increase timeout
aws lambda update-function-configuration \
  --function-name email-processing-lambda \
  --timeout 300
```

### DynamoDB Throttling
```bash
# Check capacity
aws dynamodb describe-table --table-name banking-transactions

# Update capacity
aws dynamodb update-table \
  --table-name banking-transactions \
  --provisioned-throughput ReadCapacityUnits=20,WriteCapacityUnits=20
```

### S3 Access Denied
```bash
# Check bucket policy and IAM permissions
aws s3api get-bucket-policy --bucket banking-uploads-prod
aws iam get-role-policy --role-name banking-ec2-role --policy-name policy-name
```
