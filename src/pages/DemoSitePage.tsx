// Site démo Signe & Seine : génère, à partir de la fiche, un site vitrine complet à montrer au prospect.
// Tout se passe dans le navigateur : on ajuste les textes et les photos, on regarde l'aperçu, on télécharge le fichier HTML.
import { useMemo, useState } from 'react';
import { useParams } from 'react-router';
import { Download, ExternalLink, Globe, ImagePlus, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useApp, useQuery } from '../app/context';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Alert, EmptyState } from '../components/ui/Feedback';
import { Skeleton } from '../components/ui/Extras';
import { Checkbox, Segmented, TextArea, TextField } from '../components/ui/Form';
import { CopyButton } from '../components/common';
import { DEFAULT_ACCENT, FAMILY_LABEL, demoSiteFileName, demoSiteFromProspect, metierDef, stockPhotos, type DemoFamily, type DemoSiteInput } from '../domain/demoSite';
import { renderDemoSite } from '../domain/demoSiteRender';
import type { Prospect } from '../domain/types';

export function DemoSitePage() {
  const { id = '' } = useParams();
  const { data: prospect, loading } = useQuery((a) => a.getProspect(id), [id]);
  if (loading && !prospect) return <Skeleton className="h-64" />;
  if (!prospect) return <EmptyState icon={<Globe className="h-7 w-7" />} title="Prospect introuvable" />;
  return <Editor key={prospect.id} prospect={prospect} />;
}

/** Réduit une photo (1600 px de large au plus, JPEG) pour garder un fichier HTML léger. */
async function photoToDataUrl(file: File, max = 1600): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.82);
}

function download(name: string, html: string) {
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function PhotoField({ label, value, onChange, onRemove }: { label: string; value: string; onChange: (v: string) => void; onRemove?: () => void }) {
  const [busy, setBusy] = useState(false);
  const isData = value.startsWith('data:');
  return (
    <div className="flex items-end gap-2">
      {value && <img src={value} alt="" className="h-14 w-20 shrink-0 rounded-lg object-cover" />}
      {isData ? (
        <p className="min-w-0 flex-1 pb-3 text-sm text-muted">{label} : photo importée</p>
      ) : (
        <TextField label={label} value={value} onChange={onChange} placeholder="https://… ou importer" className="min-w-0 flex-1" />
      )}
      <label className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-line bg-surface px-3 hover:bg-surface-2" title="Importer une photo">
        <ImagePlus className="h-5 w-5" aria-hidden />
        <span className="sr-only">Importer une photo pour {label}</span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={busy}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setBusy(true);
            try {
              onChange(await photoToDataUrl(f));
            } finally {
              setBusy(false);
              e.target.value = '';
            }
          }}
        />
      </label>
      {onRemove && (
        <button type="button" onClick={onRemove} className="inline-flex min-h-11 items-center rounded-xl px-2 text-muted hover:text-danger" aria-label={`Retirer ${label}`}>
          <Trash2 className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

function Editor({ prospect }: { prospect: Prospect }) {
  const { offer } = useApp();
  const [d, setD] = useState<DemoSiteInput>(() => demoSiteFromProspect(prospect, offer.name));
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const html = useMemo(() => renderDemoSite(d), [d]);
  const set = <K extends keyof DemoSiteInput>(k: K, v: DemoSiteInput[K]) => setD((x) => ({ ...x, [k]: v }));
  const setPhotos = (p: Partial<DemoSiteInput['photos']>) => setD((x) => ({ ...x, photos: { ...x.photos, ...p, stock: false } }));
  const sizeKb = Math.round(new Blob([html]).size / 1024);

  const changeFamily = (family: DemoFamily) =>
    setD((x) => ({
      ...x,
      family,
      accent: DEFAULT_ACCENT[family],
      ...(x.photos.stock ? { photos: stockPhotos(family === 'jardin' ? 'paysagiste' : x.metier, family) } : {}),
    }));

  return (
    <div>
      <PageHeader
        back={`/prospects/${prospect.id}`}
        title="Site démo"
        subtitle={`${d.name} · ${d.metier}${d.city ? ` · ${d.city}` : ''}`}
        actions={
          <Button icon={<Download className="h-5 w-5" />} onClick={() => download(demoSiteFileName(d.name), html)}>
            Télécharger
          </Button>
        }
      />

      {prospect.website && (
        <div className="mb-4">
          <Alert tone="warning" title="Cette entreprise a déjà un site">
            {prospect.website} : la démo reste possible pour proposer une refonte.
          </Alert>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card>
            <CardTitle>Modèle</CardTitle>
            <Segmented
              label="Modèle"
              value={d.family}
              onChange={changeFamily}
              options={(Object.keys(FAMILY_LABEL) as DemoFamily[]).map((f) => ({ value: f, label: f === 'jardin' ? 'Jardin' : 'Chantier' }))}
            />
            <p className="mt-2 text-sm text-muted">{FAMILY_LABEL[d.family]}</p>
            <div className="mt-3 flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm font-semibold">
                Couleur d’accent
                <input type="color" value={d.accent} onChange={(e) => set('accent', e.target.value)} className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-surface" />
              </label>
              <Button variant="ghost" size="sm" icon={<RotateCcw className="h-4 w-4" />} onClick={() => setD(demoSiteFromProspect(prospect, offer.name))}>
                Repartir de la fiche
              </Button>
            </div>
          </Card>

          <Card>
            <CardTitle>Textes</CardTitle>
            <div className="space-y-3">
              <TextField label="Nom affiché" value={d.name} onChange={(v) => set('name', v)} />
              <TextField label="Métier" value={d.metier} onChange={(v) => set('metier', v)} hint="Au singulier : « couvreur », « paysagiste »" />
              <TextField label="Grand titre" value={d.headline} onChange={(v) => set('headline', v)} />
              <TextArea label="Accroche" value={d.intro} onChange={(v) => set('intro', v)} rows={3} />
              <TextField label="Téléphone" value={d.phone ?? ''} onChange={(v) => set('phone', v || null)} />
              <TextField label="E-mail" value={d.email ?? ''} onChange={(v) => set('email', v || null)} />
              <TextField
                label="Communes desservies"
                value={d.towns.join(', ')}
                onChange={(v) => set('towns', v.split(',').map((t) => t.trim()).filter(Boolean))}
                hint="Séparées par des virgules"
              />
            </div>
          </Card>

          <Card>
            <CardTitle
              action={
                <Button size="sm" variant="ghost" onClick={() => set('services', metierDef(d.metier).services.map((s) => ({ ...s })))}>
                  Textes du métier
                </Button>
              }
            >
              Prestations
            </CardTitle>
            <div className="space-y-4">
              {d.services.map((s, i) => (
                <div key={i} className="rounded-xl border border-line p-3">
                  <div className="flex items-end gap-2">
                    <TextField
                      label={`Prestation ${i + 1}`}
                      value={s.title}
                      onChange={(v) => set('services', d.services.map((x, j) => (j === i ? { ...x, title: v } : x)))}
                      className="min-w-0 flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => set('services', d.services.filter((_, j) => j !== i))}
                      className="inline-flex min-h-11 items-center rounded-xl px-2 text-muted hover:text-danger"
                      aria-label={`Retirer la prestation ${i + 1}`}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                  <TextArea label="Description" value={s.text} onChange={(v) => set('services', d.services.map((x, j) => (j === i ? { ...x, text: v } : x)))} rows={2} className="mt-2" />
                </div>
              ))}
              {d.services.length < 9 && (
                <Button variant="secondary" size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => set('services', [...d.services, { title: 'Nouvelle prestation', text: '', icon: 'hammer' }])}>
                  Ajouter une prestation
                </Button>
              )}
            </div>
          </Card>

          <Card>
            <CardTitle>Photos</CardTitle>
            <p className="mb-3 text-sm text-muted">
              {d.photos.stock
                ? 'Photos d’illustration libres de droits du métier. Remplacez-les par celles de l’entreprise (fiche Google, réseaux sociaux) avec son accord.'
                : 'Photos personnalisées. Les photos importées sont intégrées au fichier.'}
            </p>
            <div className="space-y-3">
              <PhotoField label="Photo d’accueil" value={d.photos.hero} onChange={(v) => setPhotos({ hero: v })} />
              <PhotoField label="Photo « à propos »" value={d.photos.about} onChange={(v) => setPhotos({ about: v })} />
              {d.photos.gallery.map((g, i) => (
                <PhotoField
                  key={i}
                  label={`Réalisation ${i + 1}`}
                  value={g}
                  onChange={(v) => setPhotos({ gallery: d.photos.gallery.map((x, j) => (j === i ? v : x)) })}
                  onRemove={() => setPhotos({ gallery: d.photos.gallery.filter((_, j) => j !== i) })}
                />
              ))}
              {d.photos.gallery.length < 6 && (
                <Button variant="secondary" size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setPhotos({ gallery: [...d.photos.gallery, ''] })}>
                  Ajouter une réalisation
                </Button>
              )}
            </div>
          </Card>

          <Card>
            <CardTitle>Publication</CardTitle>
            <Checkbox checked={d.demo} onChange={(v) => set('demo', v)}>
              Mode aperçu (bandeau « site non publié », non référencé par Google)
            </Checkbox>
            <p className="mt-2 text-sm text-muted">Décochez pour la version livrée au client, une fois le site acheté.</p>
          </Card>
        </div>

        <div className="min-w-0 lg:sticky lg:top-4 lg:self-start">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Segmented
              label="Affichage"
              value={device}
              onChange={setDevice}
              options={[
                { value: 'desktop', label: 'Ordinateur' },
                { value: 'mobile', label: 'Téléphone' },
              ]}
            />
            <Button
              variant="secondary"
              size="sm"
              icon={<ExternalLink className="h-4 w-4" />}
              onClick={() => window.open(URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), '_blank', 'noopener')}
            >
              Plein écran
            </Button>
            <CopyButton text={html} label="Code HTML" />
            <span className="text-sm text-muted">{sizeKb} Ko</span>
          </div>
          <div className={`overflow-hidden rounded-2xl border border-line bg-surface-2 ${device === 'mobile' ? 'mx-auto w-[390px] max-w-full' : ''}`}>
            <iframe title="Aperçu du site démo" srcDoc={html} sandbox="allow-scripts" className="block h-[78vh] w-full bg-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
