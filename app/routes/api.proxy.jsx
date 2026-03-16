import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
  // 1. Authenticate the App Proxy request.
  // This verifies the signature coming from Shopify Storefront
  const { admin } = await authenticate.public.appProxy(request);

  if (!admin) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Handle only POST requests
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    // Generate a random discount code string
    const randomChars = Math.random().toString(36).substring(2, 8).toUpperCase();
    const discountCode = `DISCOUNT-${randomChars}`;

    // Start date in ISO format
    const startsAt = new Date().toISOString();

    const response = await admin.graphql(
      `#graphql
        mutation discountCodeBasicCreate($basicCodeDiscount: DiscountCodeBasicInput!) {
          discountCodeBasicCreate(basicCodeDiscount: $basicCodeDiscount) {
            codeDiscountNode {
              id
              codeDiscount {
                ... on DiscountCodeBasic {
                  title
                  codes(first: 1) {
                    nodes {
                      code
                    }
                  }
                  startsAt
                  endsAt
                  status
                  usageLimit
                }
              }
            }
            userErrors {
              field
              message
            }
          }
        }`,
      {
        variables: {
          basicCodeDiscount: {
            title: "10% Off Discount",
            code: discountCode,
            startsAt: startsAt,
            customerSelection: {
              all: true
            },
            customerGets: {
              value: {
                percentage: 0.1
              },
              items: {
                all: true
              }
            },
            usageLimit: 1,
            appliesOncePerCustomer: true
          }
        }
      }
    );

    const responseJson = await response.json();
    const userErrors = responseJson.data?.discountCodeBasicCreate?.userErrors;
    
    if (userErrors && userErrors.length > 0) {
      return new Response(JSON.stringify({ error: userErrors[0].message }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const generatedCode = 
      responseJson.data?.discountCodeBasicCreate?.codeDiscountNode?.codeDiscount?.codes?.nodes?.[0]?.code || discountCode;

    return new Response(JSON.stringify({ discountCode: generatedCode }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Failed to create discount via proxy", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
