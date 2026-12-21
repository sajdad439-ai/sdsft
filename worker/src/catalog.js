// =============================================================================
// idk plus — featured catalog
// -----------------------------------------------------------------------------
// A small, operator-editable catalog. Each entry becomes a card on the
// storefront and an item in the AltStore-compatible /repo.json the iOS app
// reads. Apps without an `icon` fall back to the operator's default banner.
// =============================================================================

export const DEFAULT_BANNER =
  'https://i.postimg.cc/jqGkQrdD/C9C8D46A-3CDD-4E4D-8169-21A60D49875C.jpg';

export const CATALOG = [
  {
    id: 'idk.plus.featured',
    name: 'idk plus',
    subtitle: 'متجر التطبيقات الخاص',
    developer: 'dev idk',
    tag: 'مميز',
    icon: 'https://i.postimg.cc/ZK45qXtF/5EFE5939-F8E2-4690-9D55-42D56960DA8B.png',
  },
  {
    id: 'idk.plus.player',
    name: 'مشغل الوسائط',
    subtitle: 'تشغيل موسيقى وفيديو',
    developer: 'idk plus',
    tag: 'وسائط',
  },
  {
    id: 'idk.plus.editor',
    name: 'محرر الصور',
    subtitle: 'أدوات تعديل سريعة',
    developer: 'idk plus',
    tag: 'أدوات',
  },
];

export function catalogApps() {
  return CATALOG.map((app) => ({
    id: app.id,
    name: app.name,
    subtitle: app.subtitle,
    developer: app.developer,
    tag: app.tag,
    icon: app.icon || DEFAULT_BANNER,
  }));
}

/** AltStore / AltSource source document consumed by the iOS app. */
export function repoJson() {
  const apps = CATALOG.map((app) => ({
    name: app.name,
    bundleIdentifier: app.id,
    developerName: app.developer,
    iconURL: app.icon || DEFAULT_BANNER,
    localizedDescription: app.subtitle,
    subtitle: app.subtitle,
    tintColor: '4f8dfd',
    category: 'utilities',
    versions: [
      {
        version: '1.0',
        buildVersion: '1',
        date: new Date().toISOString(),
        size: 0,
        minOSVersion: '16.0',
        localizedDescription: app.subtitle,
        downloadURL: '',
      },
    ],
  }));

  return {
    name: 'idk plus',
    identifier: 'plus.idk.store',
    subtitle: 'متجر idk plus',
    description: 'المتجر الرسمي لتطبيقات idk plus',
    iconURL: 'https://i.postimg.cc/ZK45qXtF/5EFE5939-F8E2-4690-9D55-42D56960DA8B.png',
    website: 'https://github.com/sjadhnyn410-spec',
    tintColor: '4f8dfd',
    apps,
  };
}
