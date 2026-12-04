<script setup lang="ts">
// An error message with its icon (v2 sign-in design), announced as it appears.
// Under a field (BaseField) or, when it's no one field's fault, under the form.
defineProps<{ id?: string }>()
</script>

<template>
  <p :id="id" role="alert" class="form-error">
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5v.01" />
    </svg>
    <span><slot /></span>
  </p>
</template>

<style scoped lang="scss">
.form-error {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  color: $color-error;
  @include type('small');
  font-weight: 800;

  svg {
    flex: none;
    margin-top: 1px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
}
</style>
