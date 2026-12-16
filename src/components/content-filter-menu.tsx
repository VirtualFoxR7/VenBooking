// Resumen: Habilita statusBarTranslucent en el Modal de ContentFilterMenu para que el velo semitransparente oscuro cubra todo el fondo detrás del panel de filtros.
import { useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import FilterChips from "@/components/filters";
import { FilterDrawerStyles } from "@/constants/global-styles";

export type SearchCategory = "inn" | "room" | "vehicle";

interface CategoryOption {
  key: SearchCategory;
  label: string;
}

const CATEGORY_OPTIONS: CategoryOption[] = [
  { key: "inn", label: "Posada" },
  { key: "room", label: "Habitación" },
  { key: "vehicle", label: "Vehículo" },
];

interface ContentFilterMenuProps {
  category: SearchCategory;
  filterState: string | null;
  filterCity: string | null;
  filterParish: string | null;
  onSelectCategory: (category: SearchCategory) => void;
  onSelectState: (value: string | null) => void;
  onSelectCity: (value: string | null) => void;
  onSelectParish: (value: string | null) => void;
  onResetFilters: () => void;
}

interface ContentFilterMenuViewProps extends ContentFilterMenuProps {
  visible: boolean;
  activeCount: number;
  onOpen: () => void;
  onClose: () => void;
}

function ContentFilterMenuView({
  visible,
  activeCount,
  category,
  onSelectCategory,
  onSelectState,
  onSelectCity,
  onSelectParish,
  onResetFilters,
  onOpen,
  onClose,
}: ContentFilterMenuViewProps) {
  const hasFilters = activeCount > 0;

  return (
    <>
      <Pressable
        onPress={onOpen}
        style={({ pressed }) => [
          FilterDrawerStyles.triggerBtn,
          hasFilters && FilterDrawerStyles.triggerBtnActive,
          pressed && FilterDrawerStyles.triggerBtnPressed,
        ]}
      >
        <Text
          style={[
            FilterDrawerStyles.triggerLabel,
            hasFilters && FilterDrawerStyles.triggerLabelActive,
          ]}
        >
          Filtros
        </Text>
        {hasFilters && (
          <View style={FilterDrawerStyles.countBadge}>
            <Text style={FilterDrawerStyles.countBadgeText}>{activeCount}</Text>
          </View>
        )}
      </Pressable>

      <Modal
        visible={visible}
        transparent
        statusBarTranslucent
        animationType="slide"
        onRequestClose={onClose}
      >
        <View style={FilterDrawerStyles.modalBackdrop}>
          <View style={FilterDrawerStyles.modalSheet}>
            <View style={FilterDrawerStyles.modalHeader}>
              <Text style={FilterDrawerStyles.modalTitle}>
                Filtrar contenido
              </Text>
              <Pressable onPress={onClose}>
                <Text style={FilterDrawerStyles.closeText}>Cerrar</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={FilterDrawerStyles.sectionBlock}>
                <Text style={FilterDrawerStyles.sectionLabel}>Tipo de bien</Text>
                <View style={FilterDrawerStyles.categoryRow}>
                  {CATEGORY_OPTIONS.map((option) => {
                    const isSelected = category === option.key;
                    return (
                      <Pressable
                        key={option.key}
                        onPress={() => onSelectCategory(option.key)}
                        style={[
                          FilterDrawerStyles.categoryPill,
                          isSelected && FilterDrawerStyles.categoryPillActive,
                        ]}
                      >
                        <Text
                          style={[
                            FilterDrawerStyles.categoryPillText,
                            isSelected &&
                              FilterDrawerStyles.categoryPillTextActive,
                          ]}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {category === "inn" && (
                <>
                  <View style={FilterDrawerStyles.sectionBlock}>
                    <Text style={FilterDrawerStyles.sectionLabel}>Estado</Text>
                    <FilterChips
                      fieldKey="state"
                      onSelectFilter={(val) => {
                        onSelectState(val);
                        onSelectCity(null);
                        onSelectParish(null);
                      }}
                    />
                  </View>

                  <View style={FilterDrawerStyles.sectionBlock}>
                    <Text style={FilterDrawerStyles.sectionLabel}>
                      Municipio
                    </Text>
                    <FilterChips
                      fieldKey="city"
                      onSelectFilter={(val) => {
                        onSelectCity(val);
                        onSelectParish(null);
                      }}
                    />
                  </View>

                  <View style={FilterDrawerStyles.sectionBlock}>
                    <Text style={FilterDrawerStyles.sectionLabel}>
                      Parroquia
                    </Text>
                    <FilterChips
                      fieldKey="parish"
                      onSelectFilter={onSelectParish}
                    />
                  </View>
                </>
              )}
            </ScrollView>

            <View style={FilterDrawerStyles.footerRow}>
              <Pressable
                onPress={onResetFilters}
                style={({ pressed }) => [
                  FilterDrawerStyles.resetBtn,
                  pressed && FilterDrawerStyles.triggerBtnPressed,
                ]}
              >
                <Text style={FilterDrawerStyles.resetBtnText}>Limpiar</Text>
              </Pressable>

              <Pressable
                onPress={onClose}
                style={({ pressed }) => [
                  FilterDrawerStyles.applyBtn,
                  pressed && FilterDrawerStyles.triggerBtnPressed,
                ]}
              >
                <Text style={FilterDrawerStyles.applyBtnText}>Aplicar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

export default function ContentFilterMenu(props: ContentFilterMenuProps) {
  const [visible, setVisible] = useState(false);

  const activeCount = [
    props.category !== "inn",
    Boolean(props.filterState),
    Boolean(props.filterCity),
    Boolean(props.filterParish),
  ].filter(Boolean).length;

  return (
    <ContentFilterMenuView
      {...props}
      visible={visible}
      activeCount={activeCount}
      onOpen={() => setVisible(true)}
      onClose={() => setVisible(false)}
    />
  );
}