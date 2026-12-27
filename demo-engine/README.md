# The terminal demo's engine

The simulated server on the demo page (`/veyra-labs/try`) is the app's own, compiled to WebAssembly. Nothing here copies the app:
the build takes its source from a Veyra Labs checkout.

```powershell
pwsh demo-engine/build.ps1 -App <VeyraLabs checkout>
```

The result is committed in `public/demo/`, because the deploy has neither .NET nor the app.
