import { SQSEvent } from "aws-lambda";

import { DynamoDBClient, PutItemCommand, PutItemCommandOutput } from "@aws-sdk/client-dynamodb";

import { randomUUID } from "node:crypto";

import { SNSClient, PublishCommand } from "@aws-sdk/client-sns"; 

const REGION = 'us-east-1';
const TABLE_NAME_PRODUCTS = 'Products';

const dynamoDB = new DynamoDBClient({ region: REGION });
const sns = new SNSClient({ region: REGION });

const CREATE_PRODUCT_TOPIC_ARN = process.env.CREATE_PRODUCT_TOPIC_ARN;

export const main = async (event: SQSEvent) => {
    const putOperations: Promise<PutItemCommandOutput>[] = event.Records.map(record => {
        try {
            const productData = JSON.parse(record.body);

            const { title, description, price } = productData;
            
            if (!title || !description || !price) {
                console.error("Validation failed for product data. Missing required fields.");
            } else {
                console.log('data is valid')
            }

            const putCommand = new PutItemCommand({
                TableName: TABLE_NAME_PRODUCTS,
                Item: {
                    id: { S: randomUUID() },
                    createdAt: { N: String(Date.now()) },                  
                    title: { S: productData.title },
                    description: { S: productData.description },  
                    price: { N: String(productData.price) }   
                }
            })

            const dynamoResponse =  dynamoDB.send(putCommand);

            const snsMessage = new PublishCommand({
                Subject: "New Product Created",
                    Message: JSON.stringify({
                    title: title,
                    description: description,
                    price: price
                }),
                TopicArn: CREATE_PRODUCT_TOPIC_ARN
            });

            sns.send(snsMessage)

            return dynamoResponse;
        } catch (error) {
            console.log('Lambda function failed');

            return Promise.reject(error);
        }
    })

    await Promise.all(putOperations)
}
