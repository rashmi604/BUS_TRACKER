import React from 'react';

const FavouriteStops = ({ favourites = [], onFocusStop, onRemove }) => {
  if (favourites.length === 0) return null;

  return (
    <div className="panel favourites-panel">
      <div className="favourites-head">
        <span className="section-tag">SAVED STOPS</span>
        <small>{favourites.length} saved</small>
      </div>
      <div className="favourites-chips">
        {favourites.map((stopName) => (
          <div key={stopName} className="fav-chip">
            <button
              type="button"
              className="fav-chip-main"
              onClick={() => onFocusStop?.(stopName)}
              title={`Center map on ${stopName}`}
            >
              ★ {stopName}
            </button>
            <button
              type="button"
              className="fav-chip-remove"
              onClick={() => onRemove?.(stopName)}
              aria-label={`Remove ${stopName} from favourites`}
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FavouriteStops;
