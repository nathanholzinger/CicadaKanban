import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: parseInt(process.env.VITE_PORT ?? '5173'),
    proxy: {
      '/api': {
        target: process.env.VITE_API_TARGET ?? 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test-setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      // Files with little or no logic of their own, which Playwright covers, aren't counted: the API's
      // per-resource wrappers (one request each, through `api/shared.ts`), the entry point, and the
      // shells, panels and modals whose handlers only trim a draft, call the API and set state, and the
      // Sheet's placeholder sections for features a later epic builds out. A file that gains logic of its
      // own comes off this list.
      exclude: [
        'src/main.tsx',
        'src/api/{agents,attachments,boards,columns,items,itemTypes,labels,notifications,projects,workflows,workflowTemplates,workphases}.ts',
        'src/components/{AgentsModal,BoardDragRoot,BoardToolbar,ColumnEditorModal,ConfirmDeleteButton,ConfirmDeleteInline,DragTuningPanel,NotificationsBell,ProjectOverviewTab,ProjectPage,SetupWorkflowModal,WorkphaseManagerPanel}.tsx',
        'src/components/item-detail/{AgentSection,AttachmentsSection,LabelsSection}.tsx',
      ],
      // No thresholds — client coverage is measured and reported, not gated.
      // Playwright remains the primary tool for UI-flow coverage.
    },
  },
});
