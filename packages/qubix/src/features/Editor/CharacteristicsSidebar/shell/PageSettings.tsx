import { Tabs } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { useUnit } from "effector-react";
import { useCallback } from "react";

import { type QubixLayout } from "../../../../validation";
import { $pageConfig, pageSettingsChanged } from "../../models";

import { tabStyles, CharacteristicsTabs } from "./CharacteristicsTabs";
import { LayoutFields } from "./LayoutFields";
import { SeoFields } from "./SeoFields";
import { useResponsiveLayoutEditor } from "./useResponsiveLayoutEditor";

const defaultLayout: QubixLayout = { alignment: ["center"] };

export function PageSettings() {
  const pageConfig = useUnit($pageConfig);
  const changeSettings = useUnit(pageSettingsChanged);

  const pageSettings = pageConfig.pageSettings;
  const layoutObj = pageSettings?.layout ?? defaultLayout;
  const handleLayoutChange = useCallback(
    (layout: Partial<QubixLayout>) => changeSettings({ layout }),
    [changeSettings],
  );

  const { activeLayout, updateLayoutField, changeMaxWidth, resetPadding } =
    useResponsiveLayoutEditor({
      layout: layoutObj,
      onChange: handleLayoutChange,
    });

  return (
    <CharacteristicsTabs
      aria-label={t("properties.pageSettingsAria")}
      defaultSelectedKey="settings"
    >
      <Tabs.ListContainer>
        <Tabs.List className={tabStyles.tabList}>
          <Tabs.Tab id="settings" className={tabStyles.tab}>
            {t("properties.tabSettings")}
            <Tabs.Indicator />
          </Tabs.Tab>
          <Tabs.Tab id="seo" className={tabStyles.tab}>
            {t("properties.tabSeo")}
            <Tabs.Indicator />
          </Tabs.Tab>
        </Tabs.List>
      </Tabs.ListContainer>
      <Tabs.Panel id="settings" className={tabStyles.tabPanel}>
        <LayoutFields
          layout={activeLayout}
          paddingTitle={t("layout.padding")}
          onMaxWidthChange={changeMaxWidth}
          onPaddingChange={updateLayoutField}
          onPaddingReset={resetPadding}
        />
      </Tabs.Panel>
      <Tabs.Panel id="seo" className={tabStyles.tabPanel}>
        <SeoFields seo={pageSettings?.seo} onChange={(seo) => changeSettings({ seo })} />
      </Tabs.Panel>
    </CharacteristicsTabs>
  );
}
