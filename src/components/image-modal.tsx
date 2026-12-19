// Resumen: Subcomponente reutilizable ImageModal para ampliar, hacer zoom y desplazar cualquier imagen desde pantallas o tarjetas.
import { useEffect, useState } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { Image } from "expo-image";
import { Colors } from "@/constants/colors";
import { AdminStyles, FormStyles } from "@/constants/global-styles";
import { SPACING } from "@/constants/theme";

interface ImageModalProps {
  visible: boolean;
  uri: string | null;
  title?: string;
  subtitle?: string | null;
  onClose: () => void;
  minZoom?: number;
  maxZoom?: number;
  stepZoom?: number;
  baseSize?: number;
}

export function ImageModal({
  visible,
  uri,
  title = "Vista previa",
  subtitle = null,
  onClose,
  minZoom = 1,
  maxZoom = 3.5,
  stepZoom = 0.5,
  baseSize = 340,
}: ImageModalProps) {
  const [zoomScale, setZoomScale] = useState(minZoom);

  useEffect(() => {
    if (visible) {
      setZoomScale(minZoom);
    }
  }, [visible, uri, minZoom]);

  const handleZoomOut = () => {
    setZoomScale((prev) => Math.max(minZoom, Number((prev - stepZoom).toFixed(1))));
  };

  const handleZoomReset = () => {
    setZoomScale(minZoom);
  };

  const handleZoomIn = () => {
    setZoomScale((prev) => Math.min(maxZoom, Number((prev + stepZoom).toFixed(1))));
  };

  const handleClose = () => {
    setZoomScale(minZoom);
    onClose();
  };

  return (
    <Modal
      visible={visible && Boolean(uri)}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: Colors.background,
          justifyContent: "space-between",
          padding: SPACING.md,
        }}
      >
        <View style={AdminStyles.reservationCard}>
          <Text style={AdminStyles.reservationTitle}>
            {title} — Zoom {zoomScale.toFixed(1)}x
          </Text>
          {subtitle ? (
            <Text style={AdminStyles.reservationMeta}>{subtitle}</Text>
          ) : null}
          <View style={AdminStyles.reservationActionsRow}>
            <TouchableOpacity style={FormStyles.roleOption} onPress={handleZoomOut}>
              <Text style={FormStyles.roleOptionText}>- Zoom</Text>
            </TouchableOpacity>
            <TouchableOpacity style={FormStyles.roleOption} onPress={handleZoomReset}>
              <Text style={FormStyles.roleOptionText}>1x</Text>
            </TouchableOpacity>
            <TouchableOpacity style={FormStyles.roleOption} onPress={handleZoomIn}>
              <Text style={FormStyles.roleOptionText}>+ Zoom</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
          maximumZoomScale={maxZoom}
          minimumZoomScale={minZoom}
          bouncesZoom
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
        >
          <ScrollView
            horizontal
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
            showsHorizontalScrollIndicator={false}
          >
            {uri ? (
              <Image
                source={{ uri }}
                style={{
                  width: baseSize * zoomScale,
                  height: baseSize * zoomScale,
                }}
                contentFit="contain"
              />
            ) : null}
          </ScrollView>
        </ScrollView>

        <TouchableOpacity style={FormStyles.button} onPress={handleClose}>
          <Text style={FormStyles.buttonText}>Cerrar</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}