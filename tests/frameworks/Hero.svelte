<script>
  let { title, rootProps, renderChildren, children } = $props();
</script>

<section {...rootProps} data-child-count={children?.length ?? 0}>
  <a href={title === "Buy" ? "action://addToCart" : "modal://details"}><span>{title}</span></a>
  {@render renderChildren()}
</section>
