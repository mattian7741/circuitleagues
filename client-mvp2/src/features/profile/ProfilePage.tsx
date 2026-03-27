/**
 * MVP2 profile page. League-aware affiliations, schedule painter, skill slider.
 */

import React, { useEffect, useState } from 'react';
import { api } from '@/core/api';
import type { LeagueAffiliation, ScheduleSlots } from 'shared';

const AVATAR_PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%239ca3af"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>'
);

export interface ProfileData {
  full_name: string | null;
  name_aliases: string[];
  league_affiliations: LeagueAffiliation[];
  date_of_birth: string | null;
  gender: string | null;
  zip_code: string | null;
  distance_willing_to_travel: number | null;
  profile_picture_url: string | null;
  schedule_slots: ScheduleSlots;
  preferred_formats: string[];
  avoid_formats: string[];
  skill_range_plus_minus: number | null;
  match_frequency: string | null;
  profile_seen: boolean;
  clr: number | null;
  created_at: string | null;
  updated_at: string | null;
}

const GENDER_OPTIONS = [
  { value: '', label: 'Prefer not to say' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non_binary', label: 'Non-binary' },
];

const MATCH_FREQUENCY_OPTIONS = [
  { value: '', label: 'Not specified' },
  { value: 'once_week', label: 'Once a week' },
  { value: 'twice_week', label: 'Twice a week' },
  { value: 'once_month', label: 'Once a month' },
];

const FORMAT_OPTIONS = ['8b', '9b', '10b', '14-1', 'snooker', 'one_pocket', 'straight_pool', 'other'];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`);

const inputStyle = {
  width: '100%',
  padding: 'var(--space-3) var(--space-4)',
  fontSize: 'var(--text-base)',
  border: '1px solid var(--color-border)',
  borderRadius: '8px',
  background: 'var(--color-bg)',
  color: 'var(--color-text)',
};

const labelStyle = {
  display: 'block' as const,
  fontSize: 'var(--text-sm)',
  marginBottom: 'var(--space-2)',
  color: 'var(--color-text-muted)',
};

interface ProfilePageProps {
  onContinue?: () => void;
  isFirstVisit?: boolean;
}

function defaultScheduleSlots(): ScheduleSlots {
  return { whitelist: [], blacklist: [] };
}

export function ProfilePage({ onContinue, isFirstVisit }: ProfilePageProps) {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<ProfileData>('/profile', { cache: 'no-store' })
      .then((res) => {
        if (res.error) {
          setProfile(null);
          return;
        }
        const d = res.data;
        if (d) {
          setProfile({
            ...d,
            league_affiliations: d.league_affiliations ?? [],
            schedule_slots: d.schedule_slots ?? defaultScheduleSlots(),
          });
        } else {
          setProfile(null);
        }
      })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, []);

  function update<K extends keyof ProfileData>(key: K, value: ProfileData[K]) {
    if (!profile) return;
    setProfile({ ...profile, [key]: value });
  }

  function addLeagueAffiliation(league: 'apa' | 'fargo' | 'custom') {
    if (!profile) return;
    const arr = [...(profile.league_affiliations ?? [])];
    if (league === 'apa') arr.push({ league: 'apa', member_id: '', apa8: null, apa9: null });
    else if (league === 'fargo') arr.push({ league: 'fargo', member_id: '', rating: 0 });
    else arr.push({ league: 'custom', name: '', format: '8b', rating: 0, scale_min: 0, scale_max: 100 });
    update('league_affiliations', arr);
  }

  function updateLeagueAffiliation(idx: number, patch: Partial<LeagueAffiliation>) {
    if (!profile) return;
    const arr = [...(profile.league_affiliations ?? [])];
    arr[idx] = { ...(arr[idx] ?? {}), ...patch } as LeagueAffiliation;
    update('league_affiliations', arr);
  }

  function removeLeagueAffiliation(idx: number) {
    if (!profile) return;
    update('league_affiliations', profile.league_affiliations.filter((_, i) => i !== idx));
  }

  function recalculateClr() {
    if (!profile) return;
    const affiliations = profile.league_affiliations ?? [];
    api
      .post<{ clr: number }>('/profile/calculate-clr', { league_affiliations: affiliations })
      .then((res) => {
        if (res.data?.clr != null) update('clr', res.data.clr);
      });
  }

  function toggleFormat(listKey: 'preferred_formats' | 'avoid_formats', format: string) {
    if (!profile) return;
    const arr = profile[listKey] ?? [];
    const next = arr.includes(format) ? arr.filter((f) => f !== format) : [...arr, format];
    update(listKey, next);
  }

  function toggleScheduleSlot(mode: 'whitelist' | 'blacklist', weekday: number, hourIndex: number) {
    if (!profile) return;
    const slots = profile.schedule_slots ?? defaultScheduleSlots();
    const list = [...(slots[mode] ?? [])];
    const start = `${hourIndex.toString().padStart(2, '0')}:00`;
    const end = `${(hourIndex + 1).toString().padStart(2, '0')}:00`;
    const existing = list.findIndex((s) => s.weekdays.includes(weekday) && s.start === start && s.end === end);
    if (existing >= 0) {
      const s = list[existing];
      const newDays = s.weekdays.filter((d) => d !== weekday);
      if (newDays.length === 0) list.splice(existing, 1);
      else list[existing] = { ...s, weekdays: newDays };
    } else {
      const sameSlot = list.find((s) => s.start === start && s.end === end);
      if (sameSlot) {
        list[list.indexOf(sameSlot)] = { ...sameSlot, weekdays: [...new Set([...sameSlot.weekdays, weekday])] };
      } else list.push({ weekdays: [weekday], start, end });
    }
    update('schedule_slots', { ...slots, [mode]: list });
  }

  function isSlotActive(mode: 'whitelist' | 'blacklist', weekday: number, hourIndex: number): boolean {
    const slots = profile?.schedule_slots ?? defaultScheduleSlots();
    const list = slots[mode] ?? [];
    const start = `${hourIndex.toString().padStart(2, '0')}:00`;
    const end = `${(hourIndex + 1).toString().padStart(2, '0')}:00`;
    return list.some((s) => s.weekdays.includes(weekday) && s.start === start && s.end === end);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const payload = {
      full_name: profile?.full_name?.trim() || null,
      name_aliases: (profile?.name_aliases ?? []).filter(Boolean),
      league_affiliations: (profile?.league_affiliations ?? []).map((a) => {
        if (a.league === 'apa') return { league: 'apa', member_id: (a as any).member_id?.trim() || '', apa8: (a as any).apa8, apa9: (a as any).apa9, robustness: (a as any).robustness };
        if (a.league === 'fargo') return { league: 'fargo', member_id: (a as any).member_id?.trim() || '', rating: Number((a as any).rating) || 0, robustness: (a as any).robustness };
        const c = a as any;
        return { league: 'custom', name: c.name?.trim() || '', format: c.format, member_id: c.member_id, rating: Number(c.rating) || 0, scale_min: Number(c.scale_min) || 0, scale_max: Number(c.scale_max) || 100 };
      }),
      date_of_birth: profile?.date_of_birth?.trim() || null,
      gender: profile?.gender?.trim() || null,
      zip_code: profile?.zip_code?.trim() || null,
      distance_willing_to_travel: profile?.distance_willing_to_travel ?? null,
      schedule_slots: profile?.schedule_slots ?? defaultScheduleSlots(),
      preferred_formats: profile?.preferred_formats ?? [],
      avoid_formats: profile?.avoid_formats ?? [],
      skill_range_plus_minus: profile?.skill_range_plus_minus ?? null,
      match_frequency: profile?.match_frequency?.trim() || null,
    };
    api
      .put<ProfileData>('/profile', payload)
      .then((res) => {
        setSaving(false);
        if (res.error) {
          setError(res.error.message ?? 'Failed to save');
          return;
        }
        // Prefer server response; if empty or partial, merge with current state so we never blank out
        const d = res.data;
        if (d && (d.full_name != null || d.league_affiliations?.length || Object.keys(d).length > 5)) {
          setProfile({
            ...d,
            league_affiliations: d.league_affiliations ?? [],
            schedule_slots: d.schedule_slots ?? defaultScheduleSlots(),
          });
        } else if (profile) {
          setProfile({
            ...profile,
            ...payload,
            league_affiliations: profile.league_affiliations ?? [],
            schedule_slots: profile.schedule_slots ?? defaultScheduleSlots(),
          });
        }
        onContinue?.();
      })
      .catch(() => {
        setError('Failed to save');
        setSaving(false);
      });
  }

  if (loading || !profile) {
    return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        Loading profile…
      </div>
    );
  }

  const clr = profile.clr ?? 50;
  const band = profile.skill_range_plus_minus ?? 0;
  const bandMin = Math.max(0, clr - band);
  const bandMax = Math.min(100, clr + band);

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '36rem', margin: '0 auto', padding: 'var(--space-4)' }}>
      <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>Your profile</h2>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-6)' }}>
        All fields optional. More data = better matches. If we can't schedule you, we won't.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        {/* Profile picture */}
        <section>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>Profile picture</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: '50%',
                overflow: 'hidden',
                background: 'var(--color-bg-elevated)',
                border: '2px solid var(--color-border)',
                flexShrink: 0,
              }}
            >
              <img
                src={profile.profile_picture_url || AVATAR_PLACEHOLDER}
                alt="Profile"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const fd = new FormData();
                  fd.append('file', f);
                  const res = await api.upload<{ profile_picture_url: string }>('/profile/picture', fd);
                  if (res.data?.profile_picture_url) {
                    update('profile_picture_url', res.data.profile_picture_url);
                    window.dispatchEvent(new CustomEvent('profile-picture-updated'));
                  }
                  e.target.value = '';
                }}
                style={{ display: 'none' }}
                id="profile-pic-input"
              />
              <label
                htmlFor="profile-pic-input"
                style={{
                  display: 'inline-block',
                  padding: 'var(--space-2) var(--space-4)',
                  background: 'var(--color-accent)',
                  color: 'white',
                  borderRadius: '8px',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {profile.profile_picture_url ? 'Change photo' : 'Add profile picture'}
              </label>
            </div>
          </div>
        </section>

        {/* Identity */}
        <section>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>Identity</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div>
              <label style={labelStyle}>Full name (APA/Fargo score sheets)</label>
              <input
                type="text"
                placeholder="e.g. Jane Smith"
                value={profile.full_name ?? ''}
                onChange={(e) => update('full_name', e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Other name aliases</label>
              <input
                type="text"
                placeholder="Comma-separated"
                value={(profile.name_aliases ?? []).join(', ')}
                onChange={(e) => update('name_aliases', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
                style={inputStyle}
              />
            </div>
          </div>
        </section>

        {/* League affiliations */}
        <section>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>League affiliations</h3>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)' }}>
            APA has a rating per format; Fargo covers 8b/9b/10b. Custom leagues need a scale range.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
            <button type="button" onClick={() => addLeagueAffiliation('apa')} style={chipButton}>+ APA</button>
            <button type="button" onClick={() => addLeagueAffiliation('fargo')} style={chipButton}>+ Fargo</button>
            <button type="button" onClick={() => addLeagueAffiliation('custom')} style={chipButton}>+ Custom</button>
          </div>
          {(profile.league_affiliations ?? []).map((entry, idx) => (
            <div key={idx} style={{ border: '1px solid var(--color-border)', borderRadius: '8px', padding: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
              {entry.league === 'apa' && (
                <div style={{ display: 'grid', gap: 'var(--space-2)', gridTemplateColumns: '1fr 1fr 1fr auto' }}>
                  <input placeholder="Member ID" value={(entry as any).member_id ?? ''} onChange={(e) => updateLeagueAffiliation(idx, { member_id: e.target.value })} onBlur={recalculateClr} style={{ ...inputStyle, padding: 'var(--space-2)' }} />
                  <input type="number" min={2} max={7} placeholder="APA 8-Ball" value={(entry as any).apa8 ?? ''} onChange={(e) => updateLeagueAffiliation(idx, { apa8: e.target.value ? parseInt(e.target.value, 10) : null })} onBlur={recalculateClr} style={{ ...inputStyle, padding: 'var(--space-2)' }} />
                  <input type="number" min={1} max={9} placeholder="APA 9-Ball" value={(entry as any).apa9 ?? ''} onChange={(e) => updateLeagueAffiliation(idx, { apa9: e.target.value ? parseInt(e.target.value, 10) : null })} onBlur={recalculateClr} style={{ ...inputStyle, padding: 'var(--space-2)' }} />
                  <button type="button" onClick={() => removeLeagueAffiliation(idx)} style={removeBtn}>Remove</button>
                </div>
              )}
              {entry.league === 'fargo' && (
                <div style={{ display: 'grid', gap: 'var(--space-2)', gridTemplateColumns: '1fr 1fr auto' }}>
                  <input placeholder="Member ID" value={(entry as any).member_id ?? ''} onChange={(e) => updateLeagueAffiliation(idx, { member_id: e.target.value })} onBlur={recalculateClr} style={{ ...inputStyle, padding: 'var(--space-2)' }} />
                  <input type="number" min={0} max={800} placeholder="FargoRate (0-800)" value={(entry as any).rating ?? ''} onChange={(e) => updateLeagueAffiliation(idx, { rating: parseInt(e.target.value, 10) || 0 })} onBlur={recalculateClr} style={{ ...inputStyle, padding: 'var(--space-2)' }} />
                  <button type="button" onClick={() => removeLeagueAffiliation(idx)} style={removeBtn}>Remove</button>
                </div>
              )}
              {entry.league === 'custom' && (
                <div style={{ display: 'grid', gap: 'var(--space-2)', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr auto' }}>
                  <input placeholder="League name" value={(entry as any).name ?? ''} onChange={(e) => updateLeagueAffiliation(idx, { name: e.target.value })} onBlur={recalculateClr} style={{ ...inputStyle, padding: 'var(--space-2)' }} />
                  <input placeholder="Format" value={(entry as any).format ?? ''} onChange={(e) => updateLeagueAffiliation(idx, { format: e.target.value })} onBlur={recalculateClr} style={{ ...inputStyle, padding: 'var(--space-2)' }} />
                  <input type="number" placeholder="Rating" value={(entry as any).rating ?? ''} onChange={(e) => updateLeagueAffiliation(idx, { rating: parseInt(e.target.value, 10) || 0 })} onBlur={recalculateClr} style={{ ...inputStyle, padding: 'var(--space-2)' }} />
                  <input type="number" placeholder="Min" value={(entry as any).scale_min ?? ''} onChange={(e) => updateLeagueAffiliation(idx, { scale_min: parseInt(e.target.value, 10) || 0 })} onBlur={recalculateClr} style={{ ...inputStyle, padding: 'var(--space-2)' }} />
                  <input type="number" placeholder="Max" value={(entry as any).scale_max ?? ''} onChange={(e) => updateLeagueAffiliation(idx, { scale_max: parseInt(e.target.value, 10) || 100 })} onBlur={recalculateClr} style={{ ...inputStyle, padding: 'var(--space-2)' }} />
                  <button type="button" onClick={() => removeLeagueAffiliation(idx)} style={removeBtn}>Remove</button>
                </div>
              )}
            </div>
          ))}
        </section>

        {/* CLR — always show; updates on blur of league rating inputs */}
        <section>
          <label style={labelStyle}>CLR (0–100, read-only)</label>
          <div style={{ ...inputStyle, background: 'var(--color-bg-elevated)', color: 'var(--color-text-muted)', cursor: 'not-allowed' }}>{profile.clr ?? '—'}</div>
        </section>

        {/* Demographics */}
        <section>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>Demographics & location</h3>
          <div style={{ display: 'grid', gap: 'var(--space-4)', gridTemplateColumns: '1fr 1fr' }}>
            <div>
              <label style={labelStyle}>Date of birth</label>
              <input type="date" value={profile.date_of_birth ?? ''} onChange={(e) => update('date_of_birth', e.target.value || null)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Gender (avatars & safety)</label>
              <select value={profile.gender ?? ''} onChange={(e) => update('gender', e.target.value || null)} style={inputStyle}>
                {GENDER_OPTIONS.map((o) => <option key={o.value || 'x'} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gap: 'var(--space-4)', gridTemplateColumns: '1fr 1fr', marginTop: 'var(--space-4)' }}>
            <div>
              <label style={labelStyle}>Zip code</label>
              <input type="text" placeholder="e.g. 94102" value={profile.zip_code ?? ''} onChange={(e) => update('zip_code', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Distance willing to travel (miles)</label>
              <input type="number" min={0} max={500} placeholder="e.g. 25" value={profile.distance_willing_to_travel ?? ''} onChange={(e) => update('distance_willing_to_travel', e.target.value ? parseInt(e.target.value, 10) : null)} style={inputStyle} />
            </div>
          </div>
        </section>

        {/* Schedule painter */}
        <section>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>Schedule availability</h3>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)' }}>
            Paint green = available, red = unavailable. Weekdays × hours.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-success)', marginBottom: 'var(--space-1)' }}>Available</div>
              <div style={{ display: 'grid', gridTemplateColumns: `48px repeat(7, 24px)`, gap: 2, alignItems: 'center' }}>
                <div />
                {WEEKDAYS.map((d, i) => <div key={d} style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>{d}</div>)}
                {HOURS.slice(8, 24).map((h, hi) => (
                  <React.Fragment key={h}>
                    <div style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>{h}</div>
                    {WEEKDAYS.map((_, wd) => (
                      <button
                        key={wd}
                        type="button"
                        onClick={() => toggleScheduleSlot('whitelist', wd, hi + 8)}
                        style={{
                          width: 22,
                          height: 22,
                          padding: 0,
                          border: '1px solid var(--color-border)',
                          borderRadius: 4,
                          background: isSlotActive('whitelist', wd, hi + 8) ? 'var(--color-success)' : 'var(--color-bg-elevated)',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-error)', marginBottom: 'var(--space-1)' }}>Unavailable</div>
              <div style={{ display: 'grid', gridTemplateColumns: `48px repeat(7, 24px)`, gap: 2, alignItems: 'center' }}>
                <div />
                {WEEKDAYS.map((d, i) => <div key={d} style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>{d}</div>)}
                {HOURS.slice(8, 24).map((h, hi) => (
                  <React.Fragment key={h}>
                    <div style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>{h}</div>
                    {WEEKDAYS.map((_, wd) => (
                      <button
                        key={wd}
                        type="button"
                        onClick={() => toggleScheduleSlot('blacklist', wd, hi + 8)}
                        style={{
                          width: 22,
                          height: 22,
                          padding: 0,
                          border: '1px solid var(--color-border)',
                          borderRadius: 4,
                          background: isSlotActive('blacklist', wd, hi + 8) ? 'var(--color-error)' : 'var(--color-bg-elevated)',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Disciplines */}
        <section>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>Formats</h3>
          <div style={{ marginBottom: 'var(--space-3)' }}>
            <div style={labelStyle}>Preferred</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              {FORMAT_OPTIONS.map((f) => (
                <button key={f} type="button" onClick={() => toggleFormat('preferred_formats', f)}
                  style={{ ...chipButton, background: (profile.preferred_formats ?? []).includes(f) ? 'var(--color-accent)' : 'var(--color-bg-elevated)', color: (profile.preferred_formats ?? []).includes(f) ? 'white' : 'var(--color-text)' }}>{f}</button>
              ))}
            </div>
          </div>
          <div>
            <div style={labelStyle}>Avoid</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              {FORMAT_OPTIONS.map((f) => (
                <button key={f} type="button" onClick={() => toggleFormat('avoid_formats', f)}
                  style={{ ...chipButton, background: (profile.avoid_formats ?? []).includes(f) ? 'var(--color-error)' : 'var(--color-bg-elevated)', color: (profile.avoid_formats ?? []).includes(f) ? 'white' : 'var(--color-text)' }}>{f}</button>
              ))}
            </div>
          </div>
        </section>

        {/* Skill level slider */}
        <section>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>Opponent skill range</h3>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-2)' }}>
            Accept opponents within ±{band} of your CLR. Band: {bandMin}–{bandMax}.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>0</span>
            <input
              type="range"
              min={0}
              max={10}
              value={band}
              onChange={(e) => update('skill_range_plus_minus', parseInt(e.target.value, 10))}
              style={{ flex: 1, accentColor: 'var(--color-accent)' }}
            />
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>±10</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-2)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            <span>{bandMin}</span>
            <span style={{ fontWeight: 600, color: 'var(--color-accent)' }}>CLR {clr}</span>
            <span>{bandMax}</span>
          </div>
        </section>

        {/* Match frequency */}
        <section>
          <label style={labelStyle}>Match frequency</label>
          <select value={profile.match_frequency ?? ''} onChange={(e) => update('match_frequency', e.target.value || null)} style={inputStyle}>
            {MATCH_FREQUENCY_OPTIONS.map((o) => <option key={o.value || 'x'} value={o.value}>{o.label}</option>)}
          </select>
        </section>
      </div>

      {error && <p style={{ color: 'var(--color-error)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)' }}>{error}</p>}

      <div style={{ display: 'flex', gap: 'var(--space-4)', marginTop: 'var(--space-6)' }}>
        <button type="submit" disabled={saving} style={{ flex: 1, padding: 'var(--space-3)', background: 'var(--color-accent)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: saving ? 'wait' : 'pointer' }}>
          {saving ? 'Saving…' : isFirstVisit ? 'Save & Continue' : 'Save'}
        </button>
        {isFirstVisit && onContinue && (
          <button type="button" onClick={() => api.post<unknown>('/profile/skip', {}).then((res) => !res.error && onContinue?.())}
            style={{ padding: 'var(--space-3) var(--space-4)', background: 'none', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)', borderRadius: '8px', cursor: 'pointer' }}>
            Skip for now
          </button>
        )}
      </div>
    </form>
  );
}

const chipButton = {
  padding: 'var(--space-2) var(--space-3)',
  borderRadius: '6px',
  border: '1px solid var(--color-border)',
  fontSize: 'var(--text-sm)',
  cursor: 'pointer' as const,
};

const removeBtn = {
  background: 'none',
  border: 'none',
  color: 'var(--color-text-muted)',
  fontSize: 'var(--text-sm)',
  cursor: 'pointer' as const,
};
