/**
 * @fileoverview Collapsible Royal Treasury points shop for spending Norton Dollars
 * on favour boosts, exclusive noble titles, royal decrees, and UI cosmetics.
 */

import React from "react";

/**
 * @typedef {object} ShopItem
 * @property {string} id Unique identifier for the shop item.
 * @property {string} name Display label shown in the Treasury UI.
 * @property {number} cost Price in Norton Dollars.
 * @property {string} desc Short description of the item's effect.
 * @property {boolean} [consumable=false] Whether the item can be bought repeatedly.
 */

/** @type {ShopItem[]} */
const SHOP_ITEMS = [
  {
    id: "flattery",
    name: "Royal Tribute (+20 Favour)",
    cost: 20,
    desc: "Offer gold to soothe His Majesty's temper.",
    consumable: true
  },
  {
    id: "hound_treat",
    name: "Biscuits for Bummer & Lazarus (+15 Favour)",
    cost: 15,
    desc: "Feed the Emperor's beloved San Francisco hounds.",
    consumable: true
  },
  {
    id: "title_alcatraz",
    name: "Title: Grand Duke of Alcatraz",
    cost: 35,
    desc: "Bestows an exclusive noble rank in court."
  },
  {
    id: "title_admiral",
    name: "Title: Lord High Admiral of the Bay",
    cost: 45,
    desc: "Commands the Imperial fleet across San Francisco Bay."
  },
  {
    id: "gold_theme",
    name: "Imperial Gold Regalia Theme",
    cost: 50,
    desc: "Gilds the court interface in royal gold."
  }
];

/**
 * Renders the Royal Treasury shop panel where users can spend Norton Dollars.
 * @param {object} props Component props.
 * @param {number} props.nortonDollars Current Norton Dollar balance.
 * @param {(item: ShopItem) => void} props.onPurchase Handler invoked when buying an item.
 * @param {string[]} [props.unlockedItems=[]] IDs of non-consumable items already owned.
 * @param {() => void} props.onClose Handler to collapse the shop panel.
 * @returns {JSX.Element} The rendered Treasury shop panel.
 */
export default function TreasuryShop({
  nortonDollars,
  onPurchase,
  unlockedItems = [],
  onClose
}) {
  return (
    <div className="treasury-panel" role="region" aria-label="Royal Treasury Shop">
      <div className="treasury-header">
        <h3>Royal Treasury (${nortonDollars} available)</h3>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>

      <div className="treasury-items">
        {SHOP_ITEMS.map((item) => {
          const isOwned = !item.consumable && unlockedItems.includes(item.id);
          const canAfford = nortonDollars >= item.cost;

          return (
            <div key={item.id} className="treasury-item">
              <div>
                <strong>{item.name}</strong> &mdash; ${item.cost}
                <p>{item.desc}</p>
              </div>
              <button
                type="button"
                disabled={isOwned || !canAfford}
                onClick={() => onPurchase(item)}
              >
                {isOwned ? "Owned" : `Buy ($${item.cost})`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
