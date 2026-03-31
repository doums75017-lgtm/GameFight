import { useState, useCallback } from 'react';

const CRIT_CHANCE = 0.10; 

function cloneChar(char) {
  return { ...char, currentHp: char.hp, currentMana: char.mana };
}

function generateIACharacter(playerChar) {
  return {
    _id: 'ia',
    name: 'IA Nemesis',
    avatar: '🤖',
    hp: Math.round(playerChar.hp * 0.9),
    attack: Math.round(playerChar.attack * 1.1),
    defense: Math.round(playerChar.defense * 0.9),
    speed: Math.round(playerChar.speed * 0.95),
    mana: playerChar.mana,
    currentHp: Math.round(playerChar.hp * 0.9),
    currentMana: playerChar.mana,
    skills: playerChar.skills,
  };
}

function computeDamage(attacker, defender, skill) {
  const isCrit = Math.random() < CRIT_CHANCE;
  let damage = Math.max(1, skill.power + attacker.attack - defender.defense);
  if (isCrit) damage *= 2;
  return { damage: Math.round(damage), isCrit };
}

function iaPickSkill(ia) {
  const affordable = ia.skills.filter(s => ia.currentMana >= s.manaCost);
  if (!affordable.length) return null;
  if (ia.currentHp < ia.hp * 0.3) {
    const heal = affordable.find(s => s.type === 'heal');
    if (heal) return heal;
  }
  const attacks = affordable.filter(s => s.type === 'attack' || s.type === 'special');
  if (attacks.length) return attacks[Math.floor(Math.random() * attacks.length)];
  return affordable[Math.floor(Math.random() * affordable.length)];
}

export function useCombat() {
  const [player, setPlayer] = useState(null);
  const [ia, setIa] = useState(null);
  const [log, setLog] = useState([]);
  const [turn, setTurn] = useState(1);
  const [combatOver, setCombatOver] = useState(false);
  const [winner, setWinner] = useState(null);
  const [animState, setAnimState] = useState({ playerAttack: false, iaAttack: false, playerHit: false, iaHit: false });

  const startCombat = useCallback((selectedChar) => {
    const p = cloneChar(selectedChar);
    const i = generateIACharacter(selectedChar);
    setPlayer(p);
    setIa(i);
    setLog([`⚔️ Le combat commence ! ${p.name} (Vitesse: ${p.speed}) vs ${i.name} (Vitesse: ${i.speed})`]);
    setTurn(1);
    setCombatOver(false);
    setWinner(null);
  }, []);

  const addLog = (msg) => setLog(prev => [...prev, msg]);

  const playerGoesFirst = useCallback(() => {
    return player && ia ? player.speed >= ia.speed : true;
  }, [player, ia]);

  const applySkill = useCallback((attacker, setAttacker, defender, setDefender, skill, isPlayer) => {
    const newAttacker = { ...attacker };
    const newDefender = { ...defender };

    if (newAttacker.currentMana < skill.manaCost) {
      addLog(`⚠️ ${newAttacker.name} n'a pas assez de mana pour utiliser ${skill.name}!`);
      return false;
    }

    newAttacker.currentMana -= skill.manaCost;

    let turnLog = `Tour ${turn}: ${newAttacker.name} utilise ${skill.name}`;

    if (skill.type === 'heal') {
      const healed = Math.min(skill.power, newAttacker.hp - newAttacker.currentHp);
      newAttacker.currentHp = Math.min(newAttacker.hp, newAttacker.currentHp + skill.power);
      turnLog += ` et se soigne de ${healed} PV. (${newAttacker.currentHp}/${newAttacker.hp} PV)`;
      setAttacker(newAttacker);
    } else {
      const { damage, isCrit } = computeDamage(newAttacker, newDefender, skill);
      newDefender.currentHp = Math.max(0, newDefender.currentHp - damage);
      if (isCrit) turnLog += ` 💥 COUP CRITIQUE!`;
      turnLog += ` et inflige ${damage} dégâts. ${newDefender.name} tombe à ${newDefender.currentHp} PV.`;

      setAttacker(newAttacker);
      setDefender(newDefender);

      // Animations
      if (isPlayer) {
        setAnimState(a => ({ ...a, playerAttack: true, iaHit: true }));
        setTimeout(() => setAnimState(a => ({ ...a, playerAttack: false, iaHit: false })), 600);
      } else {
        setAnimState(a => ({ ...a, iaAttack: true, playerHit: true }));
        setTimeout(() => setAnimState(a => ({ ...a, iaAttack: false, playerHit: false })), 600);
      }

      if (newDefender.currentHp <= 0) {
        turnLog += ` 💀 ${newDefender.name} est vaincu!`;
        addLog(turnLog);
        setCombatOver(true);
        setWinner(isPlayer ? 'player' : 'ia');
        return true;
      }
    }

    addLog(turnLog);
    return true;
  }, [turn]);

  const playerAction = useCallback((skill) => {
    if (combatOver || !player || !ia) return;

    let currentPlayer = { ...player };
    let currentIa = { ...ia };

    if (currentPlayer.currentMana < skill.manaCost) {
      addLog(`⚠️ Pas assez de mana pour ${skill.name}! (${currentPlayer.currentMana}/${skill.manaCost})`);
      return;
    }

    const pFirst = playerGoesFirst();

    // Tour du joueur
    let gameOver = false;
    currentPlayer.currentMana -= skill.manaCost;

    if (skill.type === 'heal') {
      currentPlayer.currentHp = Math.min(currentPlayer.hp, currentPlayer.currentHp + skill.power);
      addLog(`Tour ${turn}: ${currentPlayer.name} utilise ${skill.name} et se soigne. (${currentPlayer.currentHp}/${currentPlayer.hp} PV)`);
    } else {
      const { damage, isCrit } = computeDamage(currentPlayer, currentIa, skill);
      currentIa.currentHp = Math.max(0, currentIa.currentHp - damage);
      let msg = `Tour ${turn}: ${currentPlayer.name} utilise ${skill.name}`;
      if (isCrit) msg += ` 💥 COUP CRITIQUE!`;
      msg += ` → ${damage} dégâts. ${currentIa.name} à ${currentIa.currentHp}/${currentIa.hp} PV.`;
      addLog(msg);
      setAnimState(a => ({ ...a, playerAttack: true, iaHit: true }));
      setTimeout(() => setAnimState(a => ({ ...a, playerAttack: false, iaHit: false })), 600);
    }

    if (currentIa.currentHp <= 0) {
      addLog(`💀 ${currentIa.name} est vaincu! Vous avez gagné! 🏆`);
      setPlayer(currentPlayer);
      setIa(currentIa);
      setCombatOver(true);
      setWinner('player');
      return;
    }

    // Tour de l'IA
    const iaSkill = iaPickSkill(currentIa);
    if (!iaSkill) {
      addLog(`${currentIa.name} n'a plus de mana et passe son tour.`);
    } else {
      currentIa.currentMana -= iaSkill.manaCost;
      if (iaSkill.type === 'heal') {
        currentIa.currentHp = Math.min(currentIa.hp, currentIa.currentHp + iaSkill.power);
        addLog(`${currentIa.name} utilise ${iaSkill.name} et se soigne. (${currentIa.currentHp}/${currentIa.hp} PV)`);
      } else {
        const { damage: iaDmg, isCrit: iaCrit } = computeDamage(currentIa, currentPlayer, iaSkill);
        currentPlayer.currentHp = Math.max(0, currentPlayer.currentHp - iaDmg);
        let msg = `${currentIa.name} utilise ${iaSkill.name}`;
        if (iaCrit) msg += ` 💥 COUP CRITIQUE!`;
        msg += ` → ${iaDmg} dégâts. ${currentPlayer.name} à ${currentPlayer.currentHp}/${currentPlayer.hp} PV.`;
        addLog(msg);
        setAnimState(a => ({ ...a, iaAttack: true, playerHit: true }));
        setTimeout(() => setAnimState(a => ({ ...a, iaAttack: false, playerHit: false })), 600);
      }

      if (currentPlayer.currentHp <= 0) {
        addLog(`💀 ${currentPlayer.name} est vaincu! L'IA gagne! 🤖`);
        setPlayer(currentPlayer);
        setIa(currentIa);
        setCombatOver(true);
        setWinner('ia');
        return;
      }
    }

    setPlayer(currentPlayer);
    setIa(currentIa);
    setTurn(t => t + 1);
  }, [combatOver, player, ia, turn, playerGoesFirst]);

  return { player, ia, log, turn, combatOver, winner, animState, startCombat, playerAction };
}