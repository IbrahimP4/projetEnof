import React from 'react';

/**
 * Custom confirmation modal to replace window.confirm().
 * Usage:
 *   <ConfirmModal
 *       open={showConfirm}
 *       title="Supprimer le document ?"
 *       message="Cette action est irréversible."
 *       confirmLabel="Supprimer"
 *       danger={true}
 *       onConfirm={handleConfirm}
 *       onCancel={() => setShowConfirm(false)}
 *   />
 */
export default function ConfirmModal({ open, title, message, confirmLabel = 'Confirmer', danger = false, onConfirm, onCancel }) {
    if (!open) return null;

    return (
        <div className="modal-overlay" onClick={onCancel}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>{title || 'Confirmation'}</h3>
                </div>
                <div className="modal-body">
                    <p>{message}</p>
                </div>
                <div className="modal-footer">
                    <button className="btn" onClick={onCancel}>Annuler</button>
                    <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
