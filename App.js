import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, SafeAreaView, StatusBar, Text, View } from "react-native";
import { SHOPIFY_DOMAIN, STOREFRONT_TOKEN, API_VERSION } from "./shopify.config";

const endpoint = `https://${SHOPIFY_DOMAIN}/api/${API_VERSION}/graphql.json`;
const query = `query Products {
  products(first: 20) {
    nodes {
      id
      title
      description
      featuredImage { url altText }
      priceRange { minVariantPrice { amount currencyCode } }
    }
  }
}`;

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Shopify-Storefront-Access-Token": STOREFRONT_TOKEN
          },
          body: JSON.stringify({ query })
        });
        const result = await response.json();
        if (!response.ok || result.errors) {
          throw new Error(result.errors?.[0]?.message || "No se pudieron cargar los productos.");
        }
        setProducts(result.data?.products?.nodes || []);
      } catch (e) {
        setError(e.message || "Error de conexión con Shopify.");
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#080808" }}>
      <StatusBar barStyle="light-content" />
      <View style={{ padding: 22, borderBottomWidth: 1, borderBottomColor: "#292929" }}>
        <Text style={{ color: "#D71920", fontSize: 13, letterSpacing: 4, fontWeight: "800" }}>EL SARCO HATS</Text>
        <Text style={{ color: "#FFFFFF", fontSize: 28, fontWeight: "900", marginTop: 7 }}>THE DROP</Text>
        <Text style={{ color: "#A5A5A5", fontSize: 12, marginTop: 5 }}>OFFICIAL STORE</Text>
      </View>
      {loading ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator color="#D71920" size="large" />
          <Text style={{ color: "#AAAAAA", marginTop: 12 }}>Conectando con Shopify...</Text>
        </View>
      ) : error ? (
        <View style={{ padding: 22 }}>
          <Text style={{ color: "#D71920", fontSize: 17, fontWeight: "700" }}>No se pudo conectar</Text>
          <Text style={{ color: "#FFFFFF", marginTop: 8 }}>{error}</Text>
          <Text style={{ color: "#888888", marginTop: 12 }}>Revisa el dominio y el Public Storefront API token en shopify.config.js.</Text>
        </View>
      ) : products.length === 0 ? (
        <View style={{ padding: 22 }}>
          <Text style={{ color: "#FFFFFF", fontSize: 18, fontWeight: "700" }}>Todavía no hay productos disponibles.</Text>
          <Text style={{ color: "#999999", marginTop: 8 }}>Publica productos en Shopify y aparecerán aquí.</Text>
        </View>
      ) : (
        <FlatList
          contentContainerStyle={{ padding: 12 }}
          data={products}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 12 }}
          renderItem={({ item }) => (
            <View style={{ flex: 1, marginBottom: 18 }}>
              {item.featuredImage?.url ? (
                <Image source={{ uri: item.featuredImage.url }} style={{ width: "100%", aspectRatio: 0.9, backgroundColor: "#1B1B1B" }} resizeMode="cover" />
              ) : (
                <View style={{ width: "100%", aspectRatio: 0.9, backgroundColor: "#1B1B1B", justifyContent: "center", alignItems: "center" }}>
                  <Text style={{ color: "#777777" }}>EL SARCO</Text>
                </View>
              )}
              <Text numberOfLines={2} style={{ color: "#FFFFFF", fontSize: 14, fontWeight: "700", marginTop: 9 }}>{item.title}</Text>
              <Text style={{ color: "#D71920", fontSize: 14, fontWeight: "800", marginTop: 4 }}>
                ${Number(item.priceRange.minVariantPrice.amount).toFixed(2)} {item.priceRange.minVariantPrice.currencyCode}
              </Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
