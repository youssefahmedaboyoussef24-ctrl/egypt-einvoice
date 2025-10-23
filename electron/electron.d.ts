declare global {
  interface Window {
    api: {
      invokeMain: (channel: string, data: any) => Promise<any>;
    }
  }
}