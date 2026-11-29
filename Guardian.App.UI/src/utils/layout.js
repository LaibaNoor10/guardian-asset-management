//converts [Under Repair to under-repair]
export function toCssClass(value) {
  return value?.toLowerCase().replaceAll(" ", "-");
}
