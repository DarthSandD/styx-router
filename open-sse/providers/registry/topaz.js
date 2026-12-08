export default {
  id: "topaz",
  alias: "topaz",
  // Hidden: Topaz Labs is an image-enhancement API only (upscale / denoise /
  // sharpen / face recovery over async submit -> poll -> download at
  // api.topazlabs.com/image/v1 with an X-API-Key). It has no text-to-image
  // generation, so it cannot serve this router's image route, and the stub
  // below has no models, transport or auth. Keep hidden until a dedicated
  // enhancement flow (input image + async polling) is built for it.
  hidden: true,
  display: {
    name: "Topaz",
    icon: "image",
    color: "#059669",
    textIcon: "TP",
    website: "https://topazlabs.com",
    notice: {
      apiKeyUrl: "https://topazlabs.com/account"
    }
  },
  category: "apikey",
  authType: "apikey",
  serviceKinds: [
    "image"
  ]
};
