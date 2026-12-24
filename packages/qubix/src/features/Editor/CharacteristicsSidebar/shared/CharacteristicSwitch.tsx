import { Switch } from "@heroui/react";
import { type ReactNode } from "react";

type CharacteristicSwitchProps = {
  children: ReactNode;
  isSelected?: boolean;
  isDisabled?: boolean;
  size?: "sm" | "md" | "lg";
  onChange?: (isSelected: boolean) => void;
};

export function CharacteristicSwitch({
  children,
  isSelected,
  isDisabled,
  size = "sm",
  onChange,
}: CharacteristicSwitchProps) {
  return (
    <Switch size={size} isSelected={isSelected} isDisabled={isDisabled} onChange={onChange}>
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        {children}
      </Switch.Content>
    </Switch>
  );
}
