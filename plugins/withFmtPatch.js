/**
 * Expo config plugin that patches the Podfile to fix the fmt consteval
 * compilation error with Xcode 16.3+.
 *
 * The fmt library bundled with React Native defines FMT_USE_CONSTEVAL=1
 * when __cpp_consteval is available, but Apple Clang in Xcode 16.3+ has
 * a buggy consteval implementation. This plugin injects a post_install
 * hook that forces FMT_USE_CONSTEVAL to 0 in fmt/base.h.
 */
const { withDangerousMod } = require("expo/config-plugins");
const fs = require("fs");
const path = require("path");

function withFmtPatch(config) {
  return withDangerousMod(config, [
    "ios",
    (config) => {
      const podfilePath = path.join(
        config.modRequest.platformProjectRoot,
        "Podfile"
      );

      if (!fs.existsSync(podfilePath)) {
        console.warn("[withFmtPatch] Podfile not found, skipping patch.");
        return config;
      }

      let podfile = fs.readFileSync(podfilePath, "utf8");

      // Check if patch is already applied
      if (podfile.includes("fmt consteval patch")) {
        console.log("[withFmtPatch] Patch already applied, skipping.");
        return config;
      }

      // Simple Ruby gsub: replace every "define FMT_USE_CONSTEVAL 1" with 0
      const fmtPatchCode = `
    # --- fmt consteval patch for Xcode 16.3+ ---
    fmt_base = File.join(installer.sandbox.root, 'fmt', 'include', 'fmt', 'base.h')
    if File.exist?(fmt_base)
      content = File.read(fmt_base)
      patched = content.gsub('define FMT_USE_CONSTEVAL 1', 'define FMT_USE_CONSTEVAL 0')
      if content != patched
        File.chmod(0644, fmt_base)
        File.write(fmt_base, patched)
        Pod::UI.puts "[withFmtPatch] Patched fmt/base.h — forced FMT_USE_CONSTEVAL=0"
      end
    end
    # --- end fmt consteval patch ---`;

      // Find the react_native_post_install call and insert after it
      const rnPostInstallPattern =
        /react_native_post_install\(\s*installer,[\s\S]*?\)\s*\n/;
      const match = podfile.match(rnPostInstallPattern);

      if (match) {
        const insertPos = match.index + match[0].length;
        podfile =
          podfile.slice(0, insertPos) +
          fmtPatchCode +
          "\n" +
          podfile.slice(insertPos);
      } else {
        // Fallback: insert right after "post_install do |installer|" line
        const postInstallEnd = "  post_install do |installer|";
        const postInstallIndex = podfile.indexOf(postInstallEnd);
        if (postInstallIndex === -1) {
          console.warn(
            "[withFmtPatch] post_install block not found in Podfile, skipping."
          );
          return config;
        }
        const lineEnd = podfile.indexOf("\n", postInstallIndex);
        podfile =
          podfile.slice(0, lineEnd + 1) +
          fmtPatchCode +
          "\n" +
          podfile.slice(lineEnd + 1);
      }

      fs.writeFileSync(podfilePath, podfile, "utf8");
      console.log("[withFmtPatch] Successfully patched Podfile with fmt fix.");

      return config;
    },
  ]);
}

module.exports = withFmtPatch;
