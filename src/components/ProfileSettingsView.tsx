import React, { useState } from 'react';
import { Cloud, Database, Palette, RotateCcw, Save, Users } from 'lucide-react';
import type {
  AccentPalette,
  AppState,
  PersonId,
  PersonProfile,
  SplitMode,
  ThemeMode,
} from '../types/finance';

interface ProfileSettingsViewProps {
  state: AppState;
  supabaseOnline: boolean;
  onUpdatePerson: (id: PersonId, patch: Partial<PersonProfile>) => void;
  onUpdateConfig: (patch: Partial<AppState['config']>) => void;
  onSyncSupabase: () => Promise<string>;
  onResetSeed: () => void;
}

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({
  state,
  supabaseOnline,
  onUpdatePerson,
  onUpdateConfig,
  onSyncSupabase,
  onResetSeed,
}) => {
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    const msg = await onSyncSupabase();
    setSyncMessage(msg);
    setSyncing(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="card">
        <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Users size={21} color="var(--accent)" />
          Perfis do Casal, Tema & Conexões
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          Personalize nome, gênero, modo claro/escuro e cor favorita (Rosa ou Azul) de cada pessoa, além do rateio e sincronização com Supabase.
        </p>
      </div>

      {/* Profiles for Person 1 & Person 2 */}
      <div className="grid-2">
        {state.people.map((person, index) => (
          <div className="card" key={person.id} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="card-header" style={{ marginBottom: 4 }}>
              <h2 className="card-title">
                <Palette size={17} color={person.preferredPalette === 'azul' ? '#2563eb' : '#ec4899'} />
                Pessoa {index + 1}: {person.name}
              </h2>
              <span className={`pill ${person.preferredPalette === 'azul' ? 'pill-azul' : 'pill-rosa'}`}>
                {person.preferredTheme === 'dark' ? 'Modo Escuro' : 'Modo Claro'}
              </span>
            </div>

            <div>
              <label className="label">Nome</label>
              <input
                className="input"
                value={person.name}
                onChange={(e) => onUpdatePerson(person.id, { name: e.target.value })}
              />
            </div>

            <div className="grid-2" style={{ gap: 12 }}>
              <div>
                <label className="label">Gênero</label>
                <select
                  className="select"
                  value={person.gender}
                  onChange={(e) => {
                    const g = e.target.value as PersonProfile['gender'];
                    onUpdatePerson(person.id, {
                      gender: g,
                    });
                  }}
                >
                  <option value="feminina">Feminina</option>
                  <option value="masculina">Masculina</option>
                </select>
              </div>

              <div>
                <label className="label">Tema Preferido</label>
                <select
                  className="select"
                  value={person.preferredTheme}
                  onChange={(e) =>
                    onUpdatePerson(person.id, { preferredTheme: e.target.value as ThemeMode })
                  }
                >
                  <option value="light">Claro (alegre e nítido)</option>
                  <option value="dark">Escuro (vibrante sem cansar)</option>
                </select>
              </div>
            </div>

            <div className="grid-2" style={{ gap: 12 }}>
              <div>
                <label className="label">Cor Principal</label>
                <select
                  className="select"
                  value={person.preferredPalette}
                  onChange={(e) =>
                    onUpdatePerson(person.id, { preferredPalette: e.target.value as AccentPalette })
                  }
                >
                  <option value="rosa">Rosa Alegre</option>
                  <option value="azul">Azul Energético</option>
                  <option value="duo">Casal Duo (Rosa + Azul)</option>
                </select>
              </div>

              <div>
                <label className="label">Disponível em Conta / Débito (R$)</label>
                <input
                  className="input"
                  type="number"
                  step="0.01"
                  value={person.debitBalance}
                  onChange={(e) =>
                    onUpdatePerson(person.id, { debitBalance: Number(e.target.value) || 0 })
                  }
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Couple Split & Provisions Settings */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 className="card-title">Regras do Casal & Provisões</h2>
        <div className="grid-3" style={{ gap: 14 }}>
          <div>
            <label className="label">Nome do Sistema / Casal</label>
            <input
              className="input"
              value={state.config.coupleName}
              onChange={(e) => onUpdateConfig({ coupleName: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Rateio dos Gastos do Casal</label>
            <select
              className="select"
              value={state.config.splitMode}
              onChange={(e) => onUpdateConfig({ splitMode: e.target.value as SplitMode })}
            >
              <option value="custom">Percentual Definido (ex: 36% / 64%)</option>
              <option value="proportional">Proporcional Automático aos Salários</option>
              <option value="equal">Divisão Igualitária (50% / 50%)</option>
            </select>
          </div>

          <div>
            <label className="label">Reserva / Provisão Anual Sugerida (%)</label>
            <input
              className="input"
              type="number"
              min="0"
              max="60"
              value={state.config.annualProvisionReservePercent}
              onChange={(e) =>
                onUpdateConfig({ annualProvisionReservePercent: Number(e.target.value) || 0 })
              }
            />
          </div>
        </div>

        {state.config.splitMode === 'custom' && (
          <div style={{ maxWidth: 320 }}>
            <label className="label">
              Percentual de {state.people[0].name} ({state.people[0].customSplitPercent}% /{' '}
              {state.people[1].name} {100 - state.people[0].customSplitPercent}%)
            </label>
            <input
              className="input"
              type="range"
              min={0}
              max={100}
              value={state.people[0].customSplitPercent}
              onChange={(e) => {
                const p1Pct = Number(e.target.value);
                onUpdatePerson('p1', { customSplitPercent: p1Pct });
                onUpdatePerson('p2', { customSplitPercent: 100 - p1Pct });
              }}
            />
          </div>
        )}
      </div>

      {/* Supabase & GitHub Integration Card */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="card-header" style={{ marginBottom: 0 }}>
          <h2 className="card-title">
            <Database size={18} color="var(--accent)" />
            Integração Supabase & GitHub
          </h2>
          <span className={`pill ${supabaseOnline ? 'pill-income' : 'pill-provision'}`}>
            <Cloud size={13} /> {supabaseOnline ? 'Conectado ao Supabase' : 'Modo Local Ativo'}
          </span>
        </div>

        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Para sincronizar entre celular e computador com sua nova conta do <strong>Supabase</strong>:
          preencha <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> no arquivo <code>.env</code> e execute o script <code>supabase/schema.sql</code> no SQL Editor do Supabase.
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-primary btn-sm" onClick={handleSync} disabled={syncing}>
            <Save size={15} /> {syncing ? 'Sincronizando...' : 'Sincronizar com Supabase'}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={onResetSeed}>
            <RotateCcw size={15} /> Restaurar Dados da Planilha Exemplo
          </button>
        </div>

        {syncMessage && (
          <div style={{ fontSize: '0.83rem', color: 'var(--accent)', fontWeight: 600 }}>
            {syncMessage}
          </div>
        )}
      </div>
    </div>
  );
};
