#!/usr/bin/env python3
"""Genera Lectometro.xcodeproj. Las carpetas App, Widgets y Compartido se leen solas: agregar un .swift no requiere tocar esto."""
import json, os
A = os.path.dirname(os.path.abspath(__file__))
n = 0
def nid():
    global n; n += 1; return "4C454354%016X" % n
def q(v):
    if isinstance(v, dict): return "{" + "".join(f"{q(k)} = {q(x)}; " for k, x in v.items()) + "}"
    if isinstance(v, (list, tuple)): return "(" + "".join(q(x) + ", " for x in v) + ")"
    v = str(v); return v if v and v.isascii() and all(c.isalnum() or c in "._/" for c in v) else json.dumps(v, ensure_ascii=False)
objs = {}
def o(isa, **k): i = nid(); objs[i] = {"isa": isa, **k}; return i
carpeta = lambda p: o("PBXFileSystemSynchronizedRootGroup", path=p, sourceTree="<group>")
app, wid, com = carpeta("App"), carpeta("Widgets"), carpeta("Compartido")
conf = o("PBXFileReference", lastKnownFileType="folder", path="Config", sourceTree="<group>")
pApp = o("PBXFileReference", explicitFileType="wrapper.application", includeInIndex=0, path="Lectometro.app", sourceTree="BUILT_PRODUCTS_DIR")
pWid = o("PBXFileReference", explicitFileType="wrapper.app-extension", includeInIndex=0, path="LectometroWidgets.appex", sourceTree="BUILT_PRODUCTS_DIR")
prods = o("PBXGroup", children=[pApp, pWid], name="Products", sourceTree="<group>")
raiz = o("PBXGroup", children=[app, wid, com, conf, prods], sourceTree="<group>")
def configs(base, extra):
    ids = [o("XCBuildConfiguration", name=c, buildSettings={**base, **extra.get(c, {})}) for c in ("Debug", "Release")]
    return o("XCConfigurationList", buildConfigurations=ids, defaultConfigurationIsVisible=0, defaultConfigurationName="Release")
MAC, IOS = "[sdk=macosx*]", "[sdk=iphone*]"
proyecto = configs({
    "SDKROOT": "auto", "SUPPORTED_PLATFORMS": "macosx iphoneos iphonesimulator", "SUPPORTS_MACCATALYST": "NO", "TARGETED_DEVICE_FAMILY": "1,2",
    "MACOSX_DEPLOYMENT_TARGET": "15.0", "IPHONEOS_DEPLOYMENT_TARGET": "18.0", "SWIFT_VERSION": "5.0", "CODE_SIGN_STYLE": "Automatic",
    "MARKETING_VERSION": "1.0", "CURRENT_PROJECT_VERSION": "1", "GENERATE_INFOPLIST_FILE": "YES", "ENABLE_USER_SCRIPT_SANDBOXING": "YES", "DEVELOPMENT_LANGUAGE": "es",
    "PRODUCT_NAME": "$(TARGET_NAME)", "SWIFT_EMIT_LOC_STRINGS": "NO", "ALWAYS_SEARCH_USER_PATHS": "NO", "CLANG_ENABLE_MODULES": "YES", "ENABLE_HARDENED_RUNTIME": "YES",
    "GRUPO" + IOS: "group.dev.pages.lectometro", "GRUPO" + MAC: "$(DEVELOPMENT_TEAM:default=LOCAL).dev.pages.lectometro", "CODE_SIGN_IDENTITY" + MAC: "$(FIRMA_MAC:default=Apple Development)",
}, {"Debug": {"ONLY_ACTIVE_ARCH": "YES", "SWIFT_OPTIMIZATION_LEVEL": "-Onone", "SWIFT_ACTIVE_COMPILATION_CONDITIONS": "DEBUG", "ENABLE_TESTABILITY": "YES", "DEBUG_INFORMATION_FORMAT": "dwarf"}, "Release": {"SWIFT_COMPILATION_MODE": "wholemodule"}})
cApp = configs({
    "PRODUCT_BUNDLE_IDENTIFIER": "dev.pages.lectometro", "INFOPLIST_FILE": "Config/App-Info.plist", "ASSETCATALOG_COMPILER_APPICON_NAME": "AppIcon", "ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME": "AccentColor",
    "INFOPLIST_KEY_CFBundleDisplayName": "Lectómetro", "INFOPLIST_KEY_LSApplicationCategoryType": "public.app-category.books", "INFOPLIST_KEY_NSCameraUsageDescription": "Para buscar un libro con su portada o su código de barras.",
    "INFOPLIST_KEY_UIApplicationSceneManifest_Generation" + IOS: "YES", "INFOPLIST_KEY_UILaunchScreen_Generation" + IOS: "YES", "INFOPLIST_KEY_UISupportedInterfaceOrientations": "UIInterfaceOrientationPortrait UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight",
    "INFOPLIST_KEY_UISupportedInterfaceOrientations_iPad": "UIInterfaceOrientationPortrait UIInterfaceOrientationPortraitUpsideDown UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight",
    "CODE_SIGN_ENTITLEMENTS" + MAC: "Config/macOS-App.entitlements", "CODE_SIGN_ENTITLEMENTS" + IOS: "Config/iOS.entitlements", "LD_RUNPATH_SEARCH_PATHS": "$(inherited) @executable_path/Frameworks", "LD_RUNPATH_SEARCH_PATHS" + MAC: "$(inherited) @executable_path/../Frameworks",
}, {})
cWid = configs({
    "PRODUCT_BUNDLE_IDENTIFIER": "dev.pages.lectometro.widgets", "INFOPLIST_FILE": "Config/Widgets-Info.plist", "INFOPLIST_KEY_CFBundleDisplayName": "Lectómetro", "SKIP_INSTALL": "YES",
    "CODE_SIGN_ENTITLEMENTS" + MAC: "Config/macOS-Widgets.entitlements", "CODE_SIGN_ENTITLEMENTS" + IOS: "Config/iOS.entitlements",
    "LD_RUNPATH_SEARCH_PATHS": "$(inherited) @executable_path/Frameworks @executable_path/../../Frameworks", "LD_RUNPATH_SEARCH_PATHS" + MAC: "$(inherited) @executable_path/../Frameworks @executable_path/../../../../Frameworks",
}, {})
fases = lambda: [o(x, buildActionMask=2147483647, files=[], runOnlyForDeploymentPostprocessing=0) for x in ("PBXSourcesBuildPhase", "PBXFrameworksBuildPhase", "PBXResourcesBuildPhase")]
tWid = o("PBXNativeTarget", buildConfigurationList=cWid, buildPhases=fases(), buildRules=[], dependencies=[], fileSystemSynchronizedGroups=[wid, com], name="LectometroWidgets", productName="LectometroWidgets", productReference=pWid, productType="com.apple.product-type.app-extension")
P = nid()
proxy = o("PBXContainerItemProxy", containerPortal=P, proxyType=1, remoteGlobalIDString=tWid, remoteInfo="LectometroWidgets")
dep = o("PBXTargetDependency", target=tWid, targetProxy=proxy)
emb = o("PBXCopyFilesBuildPhase", buildActionMask=2147483647, dstPath="", dstSubfolderSpec=13, files=[o("PBXBuildFile", fileRef=pWid, settings={"ATTRIBUTES": ["RemoveHeadersOnCopy"]})], name="Embed Foundation Extensions", runOnlyForDeploymentPostprocessing=0)
tApp = o("PBXNativeTarget", buildConfigurationList=cApp, buildPhases=fases() + [emb], buildRules=[], dependencies=[dep], fileSystemSynchronizedGroups=[app, com], name="Lectometro", productName="Lectometro", productReference=pApp, productType="com.apple.product-type.application")
objs[P] = {"isa": "PBXProject", "attributes": {"BuildIndependentTargetsInParallel": 1, "LastSwiftUpdateCheck": 2700, "LastUpgradeCheck": 2700}, "buildConfigurationList": proyecto, "developmentRegion": "es", "hasScannedForEncodings": 0, "knownRegions": ["es", "Base"], "mainGroup": raiz, "minimizedProjectReferenceProxies": 1, "preferredProjectObjectVersion": 77, "productRefGroup": prods, "projectDirPath": "", "projectRoot": "", "targets": [tApp, tWid]}
with open(os.path.join(A, "Lectometro.xcodeproj/project.pbxproj"), "w") as f:
    f.write("// !$*UTF8*$!\n{\n\tarchiveVersion = 1;\n\tclasses = {};\n\tobjectVersion = 77;\n\tobjects = {\n" + "".join(f"\t\t{i} = {q(x)};\n" for i, x in objs.items()) + f"\t}};\n\trootObject = {P};\n}}\n")
iconos = [{"filename": "icono.png", "idiom": "universal", "platform": "ios", "size": "1024x1024"}] + [{"filename": "icono.png" if t * e == 1024 else f"mac-{t*e}.png", "idiom": "mac", "scale": f"{e}x", "size": f"{t}x{t}"} for t in (16, 32, 128, 256, 512) for e in (1, 2)]
info = {"author": "xcode", "version": 1}
def js(p, d): json.dump(d, open(os.path.join(A, "App/Assets.xcassets", p), "w"), indent=2)
js("Contents.json", {"info": info}); js("AppIcon.appiconset/Contents.json", {"images": iconos, "info": info})
js("AccentColor.colorset/Contents.json", {"colors": [{"idiom": "universal", "color": {"color-space": "srgb", "components": {"red": "0x2F", "green": "0x38", "blue": "0x46", "alpha": "1.000"}}}, {"idiom": "universal", "appearances": [{"appearance": "luminosity", "value": "dark"}], "color": {"color-space": "srgb", "components": {"red": "0x9F", "green": "0xB6", "blue": "0xCF", "alpha": "1.000"}}}], "info": info})
print("proyecto generado")
