import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};

export default function Index() {
  const shopify = useAppBridge();

  return (
    <s-page heading="Discount Generator Setup">
      <s-section heading="Add the Discount Generator to your Storefront">
        <s-paragraph>
          Your app is successfully installed! To allow customers to generate automatic 10% discount codes, you need to add the <strong>Discount Generator app block</strong> to your storefront theme.
        </s-paragraph>
        
        <s-box
          padding="base"
          borderWidth="base"
          borderRadius="base"
          background="subdued"
        >
          <s-stack direction="block" gap="base">
            <s-heading>Instructions</s-heading>
            <ol style={{ margin: "0", paddingLeft: "20px" }}>
              <li>Open your Shopify Admin panel.</li>
              <li>Go to <strong>Online Store</strong> &gt; <strong>Themes</strong>.</li>
              <li>Click the <strong>Customize</strong> button on your active theme.</li>
              <li>Navigate to the page where you want the button to appear (e.g., Homepage).</li>
              <li>Click <strong>Add section</strong> or <strong>Add block</strong> and select the <strong>Discount Generator</strong> under the Apps tab.</li>
              <li>Save your theme changes.</li>
            </ol>
          </s-stack>
        </s-box>

      </s-section>
    </s-page>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
