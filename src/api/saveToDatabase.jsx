import axios from "axios";

const saveManifestToDatabase = async (data) => {
    if (!data || !Array.isArray(data)) {
        console.warn("Invalid data passed to save manifest to database");
        return;
    }

    // Convert order_items → manifest format
    const manifestPayload = data.map((item) => {
        // Extract skus and qtys from order_items
        const skus = item.order_items?.map(orderItem => orderItem.sku_code) || [];
        const qtys = item.order_items?.map(orderItem => Number(orderItem.qty || 0)) || [];

        return {
            tracking_id: item.shipment_tracker || "dummy",
            sku_codes: skus,
            qty: qtys,
            courrier: item?.courrier || "NOT FOUND",
            timestamp: new Date(item.timestamp || Date.now()).toISOString()
        };
    });

    console.log("Payload", manifestPayload);

    try {
        const response = await axios.post(
            "https://inventorybackend-m1z8.onrender.com/api/v1/manifest/save",
            manifestPayload,
            { headers: { "Content-Type": "application/json" } }
        );

        console.log("Saved successfully to database:", response.data);
        return response.data;
    } catch (error) {
        console.error(
            "Failed to save manifest",
            error.response?.data || error.message
        );
        throw error; // Re-throw to let calling code handle the error
    }
};

export default saveManifestToDatabase;