import React, { act } from 'react';
import { createRoot } from 'test-renderer';
export async function mount(element: React.ReactElement) {
  const root = createRoot();
  await act(async () => { root.render(element); });
  return root;
}
export { act };
