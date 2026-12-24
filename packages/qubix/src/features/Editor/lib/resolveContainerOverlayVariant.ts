export function resolveContainerOverlayVariant({
  isSelected,
  isHovered,
  isDropTarget,
}: {
  isSelected: boolean;
  isHovered: boolean;
  isDropTarget: boolean;
}): "hover" | "selected" | "drop" | false {
  if (isDropTarget) {
    return "drop";
  }

  if (isSelected) {
    return "selected";
  }

  if (isHovered) {
    return "hover";
  }

  return false;
}
