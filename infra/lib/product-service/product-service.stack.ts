import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from "aws-cdk-lib/aws-apigateway";
import * as cdk from 'aws-cdk-lib';
import * as path from 'path';
import { Construct } from 'constructs';

export class ProductServiceLambdaStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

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

    const api = new apigateway.RestApi(this, "product-service", {
        restApiName: "Product Service",
        description: "This API serves the Lambda functions."
    });

    const productServiceIntegration = new apigateway.LambdaIntegration(lambdaFunction, {
        // requestTemplates: {
        //     "application/json":
        //       `{ "message": "$input.params('message')" }` // Map the query param message
        // },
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

    // Create a resource /hello and GET request under it
    const productsResource = api.root.addResource('products');
    // On this resource attach a GET method which pass reuest to our Lambda function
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
