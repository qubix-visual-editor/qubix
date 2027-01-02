<script>
  let { children, onClose } = $props();

  function portal(element) {
    document.body.append(element);
    return { destroy: () => element.remove() };
  }

  function closeButton(element) {
    const close = () => onClose();
    element.addEventListener("click", close);
    return { destroy: () => element.removeEventListener("click", close) };
  }
</script>

<aside use:portal>{@render children()}<button use:closeButton>Close</button></aside>
