<script setup lang="ts">
import { computed, ref, useId, useTemplateRef } from 'vue'

// A labelled text field (the prototype's tj-field) with an optional error and
// hint under it. The error comes first, marks the field invalid and is
// announced as it appears; the hint stays. `password` adds the show/hide
// button; a name field capitalizes words, everything else nothing.
const props = withDefaults(
  defineProps<{
    label: string
    autocomplete: string
    hint?: string
    error?: string
    password?: boolean
    autocapitalize?: 'none' | 'words'
  }>(),
  { hint: undefined, error: undefined, password: false, autocapitalize: 'none' },
)

const model = defineModel<string>({ required: true })
const id = useId()
const input = useTemplateRef<HTMLInputElement>('input')
const isShown = ref(false)

const errorId = `${id}-error`
const hintId = `${id}-hint`
// Read in the order they're shown: error, then hint
const describedBy = computed(
  () => [props.error && errorId, props.hint && hintId].filter(Boolean).join(' ') || undefined,
)

// The view moves focus here when this field has an error
function focus(): void {
  input.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <div class="base-field">
    <label :for="id" class="base-field__label">{{ label }}</label>
    <div class="base-field__box">
      <input
        :id="id"
        ref="input"
        v-model="model"
        class="base-field__input"
        :class="{ 'base-field__input--password': password }"
        :type="password && !isShown ? 'password' : 'text'"
        :autocomplete="autocomplete"
        :autocapitalize="autocapitalize"
        spellcheck="false"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
      />
      <button
        v-if="password"
        type="button"
        class="base-field__toggle"
        aria-label="Show password"
        :aria-pressed="isShown"
        @click="isShown = !isShown"
      >
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
          <path d="M2.5 12S6 5.5 12 5.5S21.5 12 21.5 12S18 18.5 12 18.5S2.5 12 2.5 12z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>
    </div>
    <p v-if="error" :id="errorId" role="alert" class="base-field__error">
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5.5M12 16.5v.01" />
      </svg>
      <span>{{ error }}</span>
    </p>
    <p v-if="hint" :id="hintId" class="base-field__hint">{{ hint }}</p>
  </div>
</template>

<style scoped lang="scss">
.base-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.base-field__label {
  color: $color-ink-soft;
  @include type('eyebrow');
}

.base-field__box {
  position: relative;
}

.base-field__input {
  display: block;
  width: 100%;
  height: $tap-min;
  padding: 0 $space-4;
  border: $border-card;
  border-radius: $radius-row;
  background: $color-sunken;
  box-shadow: $shadow-pressed;
  color: $color-ink;
  @include type('button');
  font-weight: 700;
  line-height: 1.5rem;

  // Thicker, in the error colour
  &[aria-invalid='true'] {
    border: $border-error;
  }
}

// Room for the show/hide button
.base-field__input--password {
  padding-right: 56px;
}

.base-field__toggle {
  position: absolute;
  top: 6px;
  right: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: $tap-target;
  height: $tap-target;
  padding: 0;
  border: 0;
  border-radius: $radius-chip;
  background: transparent;
  color: $color-ink-soft;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform $duration-press ease;

  svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  &:active {
    transform: translateY(3px);
  }
}

.base-field__hint {
  color: $color-ink-soft;
  @include type('small');
}

.base-field__error {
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
