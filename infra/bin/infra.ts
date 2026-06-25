#!/usr/bin/env node

import 'source-map-support/register';

import * as cdk from 'aws-cdk-lib/core';

import { DeployWebAppStack } from '../lib/deploy-web-app-stack';
import { HelloLambdaStack } from '../lib/hello-lambda/hello-lambda-stack';
import { ProductServiceLambdaStack } from '../lib/product-service/product-service.stack';
import { ProductSqsStack } from '../lib/product-sqs/product-sqs-stack';
import { ProductSnsStack } from '../lib/product-sns/product-sns-stack';
import { DynamoStack } from '../lib/dynamoDb/dynamo-db.stack';

const app = new cdk.App();

const dynamoStack = new DynamoStack(app, 'DynamoStack');
new DeployWebAppStack(app, 'DeployWebAppStack', {
  /* If you don't specify 'env', this stack will be environment-agnostic.
   * Account/Region-dependent features and context lookups will not work,
   * but a single synthesized template can be deployed anywhere. */

  /* Uncomment the next line to specialize this stack for the AWS Account
   * and Region that are implied by the current CLI configuration. */
  // env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION },

  /* Uncomment the next line if you know exactly what Account and Region you
   * want to deploy the stack to. */
  // env: { account: '123456789012', region: 'us-east-1' },

  /* For more information, see https://docs.aws.amazon.com/cdk/latest/guide/environments.html */
});

new HelloLambdaStack(app, 'HelloLambdaStack', {});
new ProductServiceLambdaStack(app, 'ProductServiceLambdaStack', {
  productsTable: dynamoStack.productsTable
});
new ProductSqsStack(app, 'ProductSqsStack');
new ProductSnsStack(app, 'ProductSnsStack');

