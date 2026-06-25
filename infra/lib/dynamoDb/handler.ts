import { Handler } from 'aws-lambda';
import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";
import { randomUUID } from 'node:crypto';

const dynamoDB = new DynamoDBClient({ region: process.env.AWS_REGION });
const tableName = process.env.TABLE_NAME as string;

export const addProduct: Handler = async (event, context) => {
    const body = JSON.parse(event.body);

    try {
        const command = new PutItemCommand({
            TableName: tableName,
            Item: {
                id: { S: randomUUID() },
                createdAt: { N: String(Date.now()) },                  
                title: { S: body.title },
                description: { S: body.description },  
                price: { N: String(body.price) }   
            }
        });

        const result = await dynamoDB.send(command);

        console.log('PutItem succeeded:', JSON.stringify(result, null, 2));

        return result;
    } catch (error) {
        console.error('Error:', error);

        throw new Error('Error adding item to DynamoDB table');
    }
};
