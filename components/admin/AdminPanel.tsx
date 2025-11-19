import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../utils/firebase';
import { useAdmin } from '../../contexts/AdminContext';
import StructuredEditor from './StructuredEditor';
import RawJsonEditor from './RawJsonEditor';

interface DataSource {
    name: string;
    data: any;
    onSave?: (newData: any) => void; // onSave is now optional
}

interface AdminPanelProps {
    dataSources: DataSource[];
}

const AdminPanel: React.FC<AdminPanelProps> = ({ dataSources }) => {
    const { toggleAdminMode } = useAdmin();
    const [activeSourceIndex, setActiveSourceIndex] = useState(0);
    const [editorMode, setEditorMode] = useState<'structured' | 'raw'>('structured');

    const activeSource = dataSources[activeSourceIndex];
    const isStructuredFriendly = Array.isArray(activeSource?.data) && activeSource.data.every(item => typeof item === 'object' && item !== null && !Array.isArray(item));

    React.useEffect(() => {
        if (!isStructuredFriendly) {
            setEditorMode('raw');
        } else {
            setEditorMode('structured');
        }
    }, [activeSourceIndex, isStructuredFriendly]);

    if (dataSources.length === 0) {
        // ... No data sources view
    }

    return (
        <div className="fixed inset-0 bg-background/95 z-50 p-4 lg:p-10 flex flex-col no-print">
            {/* ... Header ... */}
            <div className="flex-1 flex flex-col md:flex-row gap-6 overflow-hidden">
                {/* ... Data sources navigation ... */}
                <main className="flex-1 bg-glass p-6 rounded-lg border border-border-color overflow-hidden flex flex-col">
                     <div className="flex items-center gap-2 border-b border-border-color mb-4 flex-shrink-0">
                        {/* ... Tab buttons ... */}
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {activeSource && activeSource.name === 'User Management' ? (
                            <UserManagement />
                        ) : activeSource && editorMode === 'structured' && isStructuredFriendly ? (
                            <StructuredEditor key={activeSource.name} source={activeSource} />
                        ) : activeSource && editorMode === 'raw' ? (
                            <RawJsonEditor key={activeSource.name} source={activeSource} />
                        ) : null}
                    </div>
                </main>
            </div>
        </div>
    );
};

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchUsers = async () => {
        setIsLoading(true);
        const usersCollection = collection(db, 'users');
        const userSnapshot = await getDocs(usersCollection);
        const userList = userSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setUsers(userList);
        setIsLoading(false);
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleApprove = async (userId) => {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, { status: 'approved' });
        fetchUsers(); // Refresh the user list
    };

    const pendingUsers = users.filter(user => user.status === 'pending');
    const approvedUsers = users.filter(user => user.status === 'approved');

    if (isLoading) {
        return <p>Loading users...</p>;
    }

    return (
        <div>
            <h4 className="text-lg font-semibold text-text-primary mb-2">Pending Approval ({pendingUsers.length})</h4>
            {/* ... Pending users list with approve button ... */}
            <h4 className="text-lg font-semibold text-text-primary mb-2 mt-6">Approved Users ({approvedUsers.length})</h4>
            {/* ... Approved users list ... */}
        </div>
    );
}

export default AdminPanel;
