import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from "aws-cdk-lib/aws-apigateway";
import * as cdk from 'aws-cdk-lib';
import * as path from 'path';
import * as sqs from "aws-cdk-lib/aws-sqs";
import * as sns from "aws-cdk-lib/aws-sns";
import * as snsSubscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';

import { SqsEventSource } from "aws-cdk-lib/aws-lambda-event-sources";
import { Construct } from 'constructs';

// Define a custom interface, extending cdk.StackProps
interface ProductServiceLambdaStackProps extends cdk.StackProps {
  productsTable: dynamodb.Table;
}
export class ProductServiceLambdaStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ProductServiceLambdaStackProps) {
    super(scope, id, props);

    const { productsTable } = props;

    const catalogItemsQueue = new sqs.Queue(this, "catalogItemsQueue", {
        visibilityTimeout: cdk.Duration.seconds(180)
    });

    const createProductTopic = new sns.Topic(this, 'createProductTopic');

    const lambdaFunction = new lambda.Function(this, 'getProductsList', {
        runtime: lambda.Runtime.NODEJS_20_X,
        memorySize: 1024,
        timeout: cdk.Duration.seconds(5),
        handler: 'getProductsList.main',
        code: lambda.Code.fromAsset(path.join(__dirname, './')),
    });

    const getProductLambdaFunction = new lambda.Function(this, 'getProductById', {
        runtime: lambda.Runtime.NODEJS_20_X,
        memorySize: 1024,
        timeout: cdk.Duration.seconds(5),
        handler: 'getProductById.main',
        code: lambda.Code.fromAsset(path.join(__dirname, './')),
    }); 

    const catalogBatchProcessLambdaFunction = new lambda.Function(this, 'catalogBatchProcess', {
        runtime: lambda.Runtime.NODEJS_20_X,
        memorySize: 1024,
        timeout: cdk.Duration.seconds(5),
        handler: 'catalogBatchProcess.main',
        code: lambda.Code.fromAsset(path.join(__dirname, './')),
        environment: {
            TABLE_NAME: 'Products'
        }
    }); 

    createProductTopic.addSubscription(
        new snsSubscriptions.EmailSubscription('dimatuz1995@gmail.com')
    );

    catalogBatchProcessLambdaFunction.addEventSource(new SqsEventSource(catalogItemsQueue, {
        batchSize: 5
    }));

    createProductTopic.grantPublish(catalogBatchProcessLambdaFunction);

    productsTable.grantWriteData(catalogBatchProcessLambdaFunction);

    const api = new apigateway.RestApi(this, "product-service", {
        restApiName: "Product Service",
        description: "This API serves the Lambda functions."
    });

    const productServiceIntegration = new apigateway.LambdaIntegration(lambdaFunction, {
        integrationResponses: [
            {
                statusCode: '200',
                responseParameters: {
                    'method.response.header.Access-Control-Allow-Origin': "'*'",
                }
            },
            {
                statusCode: '404',
                responseParameters: {
                    'method.response.header.Access-Control-Allow-Origin': "'*'",
                }
            }
        ],
        proxy: false
    });

    const getProductByIdIntegration = new apigateway.LambdaIntegration(getProductLambdaFunction, {
        requestTemplates: {
            "application/json": JSON.stringify({ productId: "$input.params('productId')" })
        },
        integrationResponses: [ // Add mapping for successful response
            {
                statusCode: '200',
                responseParameters: {
                    'method.response.header.Access-Control-Allow-Origin': "'*'",
                }
            },
            {
                statusCode: '404',
                responseParameters: {
                    'method.response.header.Access-Control-Allow-Origin': "'*'",
                }
            }
        ],
        proxy: false
    });

    const productsResource = api.root.addResource('products');

    productsResource.addMethod('GET', productServiceIntegration, {
        methodResponses: [{
            statusCode: '200', 
            responseParameters: {
                'method.response.header.Access-Control-Allow-Origin': true,
            } 
        },
        {
            statusCode: '404',
            responseParameters: {
                'method.response.header.Access-Control-Allow-Origin': true,
            }
        }]
    });

    productsResource.addCorsPreflight({
        allowOrigins: ['*'],
        allowMethods: ['GET'],
    });

    const getProductByIdResource = productsResource.addResource('{productId}');

    getProductByIdResource.addMethod('GET', getProductByIdIntegration, {
        methodResponses: [{
            statusCode: '200', 
            responseParameters: {
                'method.response.header.Access-Control-Allow-Origin': true,
            } 
        }]
    });

    getProductByIdResource.addCorsPreflight({
        allowOrigins: ['*'],
        allowMethods: ['GET'],
    });
  }
}
