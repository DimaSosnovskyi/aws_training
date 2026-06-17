export interface Event {
    message: string,
    productId: string
} 

export async function main(event: Event) {
    return {
        message: `SUCCESS with message ${event.message} 🎉`
    };
}
