import React, { useState } from 'react';
import { X } from 'lucide-react';
import './CreateCohortModal.css';

const CreateClassModal = ({ isOpen, onClose, onSubmit, classItem = null }) => {
    const [formData, setFormData] = useState({
        name: classItem?.name || ''
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
        setFormData({
            name: ''
        });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2 className="modal-title">
                        {classItem ? 'Edit Class' : 'Create New Class'}
                    </h2>
                    <button onClick={onClose} className="modal-close">
                        <X size={24} />
                    </button>
                </div>

                <div className="modal-body">
                    <form onSubmit={handleSubmit} className="modal-form">
                        <div className="form-group">
                            <label className="label">Class Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className="input"
                                placeholder="e.g. Android, Fullstack, DevOps"
                                required
                            />
                        </div>

                        <div className="modal-actions">
                            <button type="button" onClick={onClose} className="btn btn-outline">
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary">
                                {classItem ? 'Update Class' : 'Create Class'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateClassModal;