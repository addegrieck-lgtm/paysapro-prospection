import { describe, expect, it } from 'vitest';
import { AGENCE_WORKSPACE } from '../src/domain/offers';
import { createProspect } from '../src/domain/prospect';
import { demoSiteFileName, demoSiteFromProspect, prospectMetier } from '../src/domain/demoSite';
import { esc, renderDemoSite, safeImg } from '../src/domain/demoSiteRender';

const ctx = { workspaceId: AGENCE_WORKSPACE, user: 'Adrien' };
const make = (input: Parameters<typeof createProspect>[0]) => createProspect(input, ctx, 'manual');

describe('site démo Signe & Seine', () => {
  it('choisit le modèle selon le métier (code NAF)', () => {
    const jardin = demoSiteFromProspect(make({ name: 'JARDINS DU CAUX', nafCode: '81.30Z', city: 'GRUCHET-LE-VALASSE' }));
    expect(jardin.family).toBe('jardin');
    expect(jardin.metier).toBe('paysagiste');
    expect(jardin.name).toBe('Jardins du Caux');
    expect(jardin.city).toBe('Gruchet-le-Valasse');
    expect(jardin.photos.stock).toBe(true);
    expect(jardin.photos.gallery.length).toBeGreaterThan(3);

    const couvreur = demoSiteFromProspect(make({ name: 'Martin Couverture', nafCode: '43.91B', city: 'Bolbec' }));
    expect(couvreur.family).toBe('chantier');
    expect(couvreur.services[0].title).toMatch(/toiture/i);
    expect(couvreur.headline).toContain('Bolbec');
  });

  it('prend un modèle BTP générique pour un métier inconnu', () => {
    const p = make({ name: 'Atelier X', nafCode: null, activity: 'Ferronnerie' });
    expect(prospectMetier(p)).toBe('ferronnerie');
    expect(demoSiteFromProspect(p).family).toBe('chantier');
  });

  it("n'invente pas d'avis : le bloc n'apparaît qu'avec une fiche Google renseignée", () => {
    const sans = renderDemoSite(demoSiteFromProspect(make({ name: 'A', nafCode: '43.21A' })));
    expect(sans).not.toContain('sur Google');
    const avec = renderDemoSite(demoSiteFromProspect(make({ name: 'A', nafCode: '43.21A', googleRating: 4.7, googleReviews: 12 })));
    expect(avec).toContain('4,7/5');
    expect(avec).toContain('12 avis');
  });

  it('échappe les données de la fiche et marque la démo noindex', () => {
    const d = demoSiteFromProspect(make({ name: '<script>alert(1)</script>', nafCode: '81.30Z' }));
    const html = renderDemoSite(d);
    expect(html).not.toContain('<script>alert(1)');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('noindex');
    expect(renderDemoSite({ ...d, demo: false })).not.toContain('noindex');
  });

  it('refuse les images dangereuses', () => {
    expect(safeImg('javascript:alert(1)')).toBe('');
    expect(safeImg('https://x.fr/a.jpg") ; background:url(evil')).toBe('');
    expect(safeImg('https://images.unsplash.com/photo-1?w=10&q=80')).toBe('https://images.unsplash.com/photo-1?w=10&amp;q=80');
    expect(safeImg('data:image/jpeg;base64,AAAA')).toBe('data:image/jpeg;base64,AAAA');
    expect(esc(`a"b'c`)).toBe('a&quot;b&#39;c');
  });

  it('propose un nom de fichier propre', () => {
    expect(demoSiteFileName('Élagage & Fils')).toBe('site-demo-elagage-fils.html');
  });
});
