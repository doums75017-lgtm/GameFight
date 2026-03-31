import React, { useEffect } from 'react';
import { useCombat } from '../hooks/useCombat';
import ProgressBar from '../components/ProgressBar';

const Arena = ({ character, onBack }) => {
  const { player, ia, log, turn, combatOver, winner, animState, startCombat, playerAction } = useCombat();

  useEffect(() => {
    if (character) startCombat(character);
  }, [character]);

  if (!player || !ia) return <div className="arena-loading">Préparation du combat...</div>;

  return (
    <div className="arena-page">
      <div className="arena-header">
        <span>🏟️ ARÈNE — Tour {turn}</span>
        <button className="btn btn-outline btn-sm" onClick={onBack}>← Retour</button>
      </div>

      <div className="arena-field">
        {/* Player */}
        <div className={`fighter player-side ${animState.playerAttack ? 'anim-attack' : ''} ${animState.playerHit ? 'anim-hit' : ''}`}>
          <div className="fighter-name">{player.name} (Vous)</div>
          <div className="fighter-avatar">{player.avatar}</div>
          <ProgressBar current={player.currentHp} max={player.hp} color="#2ecc71" label="❤️" animated />
          <ProgressBar current={player.currentMana} max={player.mana} color="#3498db" label="💧" animated />
          <div className="fighter-numbers">
            <span>⚔️{player.attack}</span><span>🛡️{player.defense}</span><span>💨{player.speed}</span>
          </div>
        </div>

        <div className="vs-badge">VS</div>

        {/* IA */}
        <div className={`fighter ia-side ${animState.iaAttack ? 'anim-attack-ia' : ''} ${animState.iaHit ? 'anim-hit' : ''}`}>
          <div className="fighter-name">{ia.name} (IA)</div>
          <div className="fighter-avatar">{ia.avatar}</div>
          <ProgressBar current={ia.currentHp} max={ia.hp} color="#e63946" label="❤️" animated />
          <ProgressBar current={ia.currentMana} max={ia.mana} color="#3498db" label="💧" animated />
          <div className="fighter-numbers">
            <span>⚔️{ia.attack}</span><span>🛡️{ia.defense}</span><span>💨{ia.speed}</span>
          </div>
        </div>
      </div>

      {!combatOver && (
        <div className="skills-bar">
          <p className="skills-label">🎯 Choisissez une compétence :</p>
          <div className="skills-grid">
            {player.skills.map((skill, i) => {
              const canUse = player.currentMana >= skill.manaCost;
              return (
                <button
                  key={i}
                  className={`skill-btn skill-${skill.type} ${!canUse ? 'disabled' : ''}`}
                  onClick={() => canUse && playerAction(skill)}
                  disabled={!canUse}
                  title={`${skill.description} | Coût: ${skill.manaCost} mana | Puissance: ${skill.power}`}
                >
                  <span className="skill-icon">
                    {skill.type === 'attack' ? '⚔️' : skill.type === 'special' ? '💥' : skill.type === 'heal' ? '💚' : '🛡️'}
                  </span>
                  <span className="skill-name">{skill.name}</span>
                  <span className="skill-cost">💧{skill.manaCost}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {combatOver && (
        <div className={`result-banner ${winner === 'player' ? 'win' : 'lose'}`}>
          {winner === 'player' ? '🏆 VICTOIRE !' : '💀 DÉFAITE...'}
          <button className="btn btn-primary" style={{ marginLeft: 16 }} onClick={onBack}>
            Rejouer
          </button>
        </div>
      )}

      <div className="combat-log">
        <h3>📜 Journal de combat</h3>
        <div className="log-entries">
          {[...log].reverse().map((entry, i) => (
            <div key={i} className={`log-entry ${entry.includes('CRITIQUE') ? 'crit' : ''} ${entry.includes('vaincu') ? 'death' : ''}`}>
              {entry}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Arena;