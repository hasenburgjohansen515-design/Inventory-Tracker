import React, { useState, useEffect, useRef } from 'react';

const INITIAL_ITEMS = [
  { id: '101', name: 'goBILDA Yellowjacket 312 RPM Gear Motor', category: 'MOTORS', qty: 12, unit: 'PCS', min: 4, bin: 'GB-BIN-01' },
  { id: '102', name: 'goBILDA Yellowjacket 435 RPM Gear Motor', category: 'MOTORS', qty: 16, unit: 'PCS', min: 4, bin: 'GB-BIN-01' },
  { id: '104', name: 'REV NEO V1.1 Brushless Motor', category: 'MOTORS', qty: 14, unit: 'PCS', min: 6, bin: 'REV-BIN-02' },
  { id: '105', name: 'REV NEO 550 Brushless Motor', category: 'MOTORS', qty: 10, unit: 'PCS', min: 4, bin: 'REV-BIN-02' },
  { id: '107', name: 'CTRE Kraken X60 Powered by Talon FX', category: 'MOTORS', qty: 16, unit: 'PCS', min: 8, bin: 'CTRE-BIN-01' },
  { id: '109', name: 'REV SPARK MAX Motor Controller', category: 'CONTROLLERS', qty: 18, unit: 'PCS', min: 6, bin: 'REV-BIN-04' },
  { id: '201', name: 'goBILDA 12V 3000mAh NiMH Battery', category: 'POWER', qty: 6, unit: 'PCS', min: 4, bin: 'BATTERY-RACK' },
  { id: '202', name: 'MK ES17-12 12V 18Ah SLA FRC Battery', category: 'POWER', qty: 8, unit: 'PCS', min: 4, bin: 'BATTERY-RACK' },
  { id: '203', name: 'REV Power Distribution Grid (PDH)', category: 'POWER', qty: 3, unit: 'PCS', min: 2, bin: 'FRC-ELEC-01' },
  { id: '207', name: '10 AWG Red/Black Silicone Wire', category: 'WIRING', qty: 120, unit: 'FT', min: 30, bin: 'WIRE-RACK' },
  { id: '301', name: 'goBILDA 1120 Series Channel (1-Hole 43mm)', category: 'STRUCTURE', qty: 20, unit: 'PCS', min: 5, bin: 'GB-STRUCT-01' },
  { id: '305', name: 'REV 15mm Extrusion (1000mm)', category: 'STRUCTURE', qty: 25, unit: 'PCS', min: 8, bin: 'REV-EXTRUSION' },
  { id: '401', name: 'REV MAXSwerve Module Kit', category: 'MOTION', qty: 8, unit: 'PCS', min: 4, bin: 'SWERVE-BIN-01' },
  { id: '501', name: 'REV 3in MAXSwerve Wheel', category: 'WHEELS', qty: 16, unit: 'PCS', min: 8, bin: 'WHEEL-BIN-01' },
  { id: '601', name: 'M3 x 8mm Button Head Screws', category: 'HARDWARE', qty: 400, unit: 'PCS', min: 100, bin: 'METRIC-FASTENERS' }
];

export default function App() {
  const [sheetUrl, setSheetUrl] = useState(() => localStorage.getItem('frc_sheet_api_url') || '');
  const [items, setItems] = useState([]);
  const [logs, setLogs] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [users, setUsers] = useState([]);
  const [dailyCode, setDailyCode] = useState('UNKNOWN');
  const [isLoading, setIsLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState('OFFLINE / LOCAL');

  const [currentUser, setCurrentUser] = useState(() => localStorage.getItem('frc_active_user') || null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [userPassInput, setUserPassInput] = useState('');
  const [userLoginError, setUserLoginError] = useState(false);

  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [animalInput, setAnimalInput] = useState('');
  const [checkInMsg, setCheckInMsg] = useState({ text: '', error: false });

  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPassInput, setAdminPassInput] = useState('');
  const [adminError, setAdminError] = useState(false);
  const [showUserMgmt, setShowUserMgmt] = useState(false);

  const [editUserId, setEditUserId] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editUserPass, setEditUserPass] = useState('');

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [showAddForm, setShowAddForm] = useState(false);

  const [customQtyMap, setCustomQtyMap] = useState({});

  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('MOTORS');
  const [newItemQty, setNewItemQty] = useState('');
  const [newItemUnit, setNewItemUnit] = useState('PCS');
  const [newItemBin, setNewItemBin] = useState('');

  const searchInputRef = useRef(null);

  const fetchFromSheets = async () => {
    if (!sheetUrl) return;
    setIsLoading(true);
    try {
      const res = await fetch(sheetUrl);
      const data = await res.json();
      if (data.items && data.items.length > 0) {
        setItems(data.items);
      } else {
        seedGoogleSheets(sheetUrl);
      }
      if (data.logs) setLogs(data.logs);
      if (data.attendance) setAttendance(data.attendance);
      if (data.users) setUsers(data.users);
      if (data.dailyCode) setDailyCode(data.dailyCode);

      setSyncStatus('SYNCED WITH GOOGLE SHEETS');
    } catch (err) {
      console.error(err);
      setSyncStatus('SYNC ERROR / CHECK URL');
    } finally {
      setIsLoading(false);
    }
  };

  const seedGoogleSheets = async (targetUrl) => {
    setIsLoading(true);
    try {
      await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({
          action: 'INITIAL_SEED',
          items: INITIAL_ITEMS,
          logText: 'SYS INITIALIZED: DATABASE SEEDED WITH MASTER HARDWARE LIST'
        })
      });
      fetchFromSheets();
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (sheetUrl) {
      localStorage.setItem('frc_sheet_api_url', sheetUrl);
      fetchFromSheets();
    }
  }, [sheetUrl]);

  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  const postToSheets = async (payload) => {
    if (!sheetUrl) return;
    try {
      await fetch(sheetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload)
      });
      if (payload.logText) {
        const logEntry = {
          id: Date.now(),
          time: new Date().toLocaleTimeString(),
          text: payload.logText
        };
        setLogs(prev => [logEntry, ...prev.slice(0, 19)]);
      }
    } catch (err) {
      console.error('Failed to update Google Sheets', err);
    }
  };

  const getUserTag = () => {
    if (currentUser) return `BY [${currentUser.toUpperCase()}]`;
    return 'BY [GUEST]';
  };

  const handleUserLogin = async (e) => {
    e.preventDefault();
    const targetUser = users.find(u => u.id === selectedUserId);
    if (!targetUser) return;

    setIsLoading(true);
    try {
      const res = await fetch(sheetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({
          action: 'VERIFY_USER',
          userId: targetUser.id,
          password: userPassInput
        })
      });
      const result = await res.json();

      if (result.success) {
        setCurrentUser(targetUser.username);
        localStorage.setItem('frc_active_user', targetUser.username);
        setShowUserModal(false);
        setUserPassInput('');
        setUserLoginError(false);
        postToSheets({ action: 'LOG_ONLY', logText: `USER SESSION STARTED: ${targetUser.username}` });
      } else {
        setUserLoginError(true);
      }
    } catch (err) {
      console.error(err);
      setUserLoginError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserLogout = () => {
    const prevUser = currentUser;
    setCurrentUser(null);
    localStorage.removeItem('frc_active_user');
    postToSheets({ action: 'LOG_ONLY', logText: `USER SESSION ENDED: ${prevUser}` });
  };

  const handleCheckInSubmit = (e) => {
    e.preventDefault();
    if (!currentUser) {
      setCheckInMsg({ text: 'ERROR: MUST BE LOGGED IN TO CHECK-IN.', error: true });
      return;
    }

    if (animalInput.trim().toUpperCase() === dailyCode.toUpperCase()) {
      setCheckInMsg({ text: `SUCCESS: ATTENDANCE RECORDED FOR ${currentUser}`, error: false });
      
      const newAtt = {
        id: Date.now(),
        time: new Date().toLocaleTimeString(),
        date: new Date().toLocaleDateString(),
        userName: currentUser,
        status: 'PRESENT'
      };
      setAttendance(prev => [newAtt, ...prev]);

      postToSheets({
        action: 'RECORD_ATTENDANCE',
        userName: currentUser,
        logText: `DAILY ATTENDANCE RECORDED: ${currentUser} [PASS: ${dailyCode}]`
      });

      setTimeout(() => {
        setShowCheckInModal(false);
        setAnimalInput('');
        setCheckInMsg({ text: '', error: false });
      }, 1500);
    } else {
      setCheckInMsg({ text: 'INVALID DAILY ANIMAL CODE.', error: true });
    }
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminPassInput.toLowerCase() === 'admin' || adminPassInput === '1234') {
      setIsAdmin(true);
      setShowAdminModal(false);
      setAdminPassInput('');
      setAdminError(false);
      postToSheets({ action: 'LOG_ONLY', logText: `SYS SECURITY: ADMIN LOGGED IN ${getUserTag()}` });
    } else {
      setAdminError(true);
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    setShowAddForm(false);
    setShowUserMgmt(false);
    postToSheets({ action: 'LOG_ONLY', logText: `SYS SECURITY: ADMIN LOGGED OUT ${getUserTag()}` });
  };

  const handleSaveUser = (e) => {
    e.preventDefault();
    if (!editUsername) return;

    const targetId = editUserId || Date.now().toString();
    const updatedUser = {
      id: targetId,
      username: editUsername.trim().toUpperCase(),
      password: editUserPass || '1234'
    };

    setUsers(prev => {
      const idx = prev.findIndex(u => u.id === targetId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { id: updatedUser.id, username: updatedUser.username };
        return next;
      }
      return [...prev, { id: updatedUser.id, username: updatedUser.username }];
    });

    postToSheets({
      action: 'SAVE_USER',
      user: updatedUser,
      logText: `ADMIN UPDATED USER ACCOUNT: ${updatedUser.username}`
    });

    setEditUserId('');
    setEditUsername('');
    setEditUserPass('');
  };

  const handleCheckout = (item, amount) => {
    const qtyToSubtract = Math.max(1, Number(amount) || 1);
    const newQty = Math.max(0, item.qty - qtyToSubtract);
    setItems(prev => prev.map(i => (i.id === item.id ? { ...i, qty: newQty } : i)));

    const logText = `CHECKOUT ${getUserTag()}: -${qtyToSubtract} ${item.unit} | ${item.name}`;
    postToSheets({ action: 'UPDATE_QTY', id: item.id, newQty, logText });

    setCustomQtyMap(prev => ({ ...prev, [item.id]: '' }));
  };

  const handleRestock = (item, amount) => {
    if (!isAdmin) return;
    const newQty = item.qty + amount;
    setItems(prev => prev.map(i => (i.id === item.id ? { ...i, qty: newQty } : i)));

    const logText = `ADMIN RESTOCK ${getUserTag()}: +${amount} ${item.unit} | ${item.name}`;
    postToSheets({ action: 'UPDATE_QTY', id: item.id, newQty, logText });
  };

  const handleDeleteItem = (item) => {
    if (!isAdmin) return;
    setItems(prev => prev.filter(i => i.id !== item.id));

    const logText = `ADMIN REMOVED ITEM ${getUserTag()}: ${item.name}`;
    postToSheets({ action: 'DELETE_ITEM', id: item.id, logText });
  };

  const handleAddNewItem = (e) => {
    e.preventDefault();
    if (!isAdmin || !newItemName) return;

    const newItem = {
      id: Date.now().toString(),
      name: newItemName,
      category: newItemCategory.toUpperCase() || 'GENERAL',
      qty: Number(newItemQty) || 0,
      unit: newItemUnit.toUpperCase(),
      min: 5,
      bin: newItemBin.toUpperCase() || 'PIT MAIN'
    };

    setItems([newItem, ...items]);
    setNewItemName('');
    setNewItemQty('');
    setNewItemBin('');
    setShowAddForm(false);

    const logText = `ADMIN ADDED NEW PART ${getUserTag()}: ${newItem.name}`;
    postToSheets({ action: 'ADD_ITEM', item: newItem, logText });
  };

  const categories = ['ALL', 'MOTORS', 'CONTROLLERS', 'POWER', 'WIRING', 'STRUCTURE', 'GEARBOXES', 'MOTION', 'WHEELS', 'SHAFTS', 'HARDWARE', 'CONSUMABLES'];

  const filteredItems = items.filter(i => {
    const matchesCategory = selectedCategory === 'ALL' || i.category === selectedCategory;
    const matchesSearch =
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.category.toLowerCase().includes(search.toLowerCase()) ||
      i.bin.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div style={{
      backgroundColor: '#0a0a0a',
      color: '#e5e5e5',
      minHeight: '100vh',
      padding: '20px',
      fontFamily: 'Consolas, Monaco, "Courier New", monospace, sans-serif',
      boxSizing: 'border-box'
    }}>
      <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
        
        <div style={{
          backgroundColor: '#121212',
          border: '1px solid #333',
          padding: '10px 16px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap'
        }}>
          <span style={{ fontSize: '11px', color: '#f59e0b', fontWeight: 'bold' }}>
            WEB APP URL:
          </span>
          <input
            type="text"
            placeholder="PASTE YOUR GOOGLE APPS SCRIPT EXEC URL HERE..."
            value={sheetUrl}
            onChange={e => setSheetUrl(e.target.value)}
            style={{
              flex: '1',
              minWidth: '280px',
              backgroundColor: '#0a0a0a',
              color: '#38bdf8',
              border: '1px solid #262626',
              borderRadius: '0px',
              padding: '6px 10px',
              fontSize: '11px',
              fontFamily: 'inherit'
            }}
          />
          <button
            onClick={fetchFromSheets}
            style={{
              backgroundColor: '#2563eb',
              color: '#ffffff',
              border: 'none',
              borderRadius: '0px',
              padding: '6px 12px',
              fontSize: '10px',
              fontWeight: 'bold',
              cursor: 'pointer',
              textTransform: 'uppercase'
            }}
          >
            {isLoading ? 'SYNCING...' : 'RE-SYNC DATABASE'}
          </button>
          <span style={{ fontSize: '10px', color: syncStatus.includes('SYNCED') ? '#22c55e' : '#ef4444' }}>
            [{syncStatus}]
          </span>
        </div>

        <header style={{
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          paddingBottom: '16px',
          borderBottom: '2px solid #222',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div>
            <div style={{ fontSize: '11px', color: '#f59e0b', letterSpacing: '2px', fontWeight: 'bold' }}>
              SYS.VER // 7.0 // 
            </div>
            <h1 style={{ fontSize: '24px', margin: '4px 0 0 0', color: '#ffffff', letterSpacing: '1px', textTransform: 'uppercase' }}>
              HARDWARE INVENTORY CONTROL
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            
            <button
              onClick={() => setShowCheckInModal(true)}
              style={{
                backgroundColor: '#16a34a',
                color: '#ffffff',
                border: '1px solid #22c55e',
                borderRadius: '0px',
                padding: '10px 16px',
                fontSize: '12px',
                fontWeight: 'bold',
                letterSpacing: '1px',
                cursor: 'pointer',
                textTransform: 'uppercase'
              }}
            >
              [ DAILY CHECK-IN ]
            </button>

            {currentUser ? (
              <button
                onClick={handleUserLogout}
                style={{
                  backgroundColor: '#1e293b',
                  color: '#38bdf8',
                  border: '1px solid #38bdf8',
                  borderRadius: '0px',
                  padding: '10px 16px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  letterSpacing: '1px',
                  cursor: 'pointer',
                  textTransform: 'uppercase'
                }}
              >
                [ USER: {currentUser} (LOGOUT) ]
              </button>
            ) : (
              <button
                onClick={() => {
                  setShowUserModal(true);
                  if (users.length > 0 && !selectedUserId) setSelectedUserId(users[0].id);
                }}
                style={{
                  backgroundColor: '#121212',
                  color: '#38bdf8',
                  border: '1px solid #38bdf8',
                  borderRadius: '0px',
                  padding: '10px 16px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  letterSpacing: '1px',
                  cursor: 'pointer',
                  textTransform: 'uppercase'
                }}
              >
                [ USER LOGIN ]
              </button>
            )}

            {isAdmin ? (
              <button
                onClick={handleAdminLogout}
                style={{
                  backgroundColor: '#15803d',
                  color: '#ffffff',
                  border: '1px solid #22c55e',
                  borderRadius: '0px',
                  padding: '10px 16px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  letterSpacing: '1px',
                  cursor: 'pointer',
                  textTransform: 'uppercase'
                }}
              >
                [ ADMIN LOGOUT ]
              </button>
            ) : (
              <button
                onClick={() => setShowAdminModal(true)}
                style={{
                  backgroundColor: '#121212',
                  color: '#f59e0b',
                  border: '1px solid #f59e0b',
                  borderRadius: '0px',
                  padding: '10px 16px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  letterSpacing: '1px',
                  cursor: 'pointer',
                  textTransform: 'uppercase'
                }}
              >
                [ ADMIN LOGIN ]
              </button>
            )}

            {isAdmin && (
              <>
                <button
                  onClick={() => setShowUserMgmt(!showUserMgmt)}
                  style={{
                    backgroundColor: '#f59e0b',
                    color: '#000000',
                    border: 'none',
                    borderRadius: '0px',
                    padding: '10px 16px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    letterSpacing: '1px',
                    cursor: 'pointer',
                    textTransform: 'uppercase'
                  }}
                >
                  {showUserMgmt ? '[ CLOSE USERS ]' : '[ MANAGE USERS ]'}
                </button>

                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  style={{
                    backgroundColor: showAddForm ? '#dc2626' : '#2563eb',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '0px',
                    padding: '10px 16px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    letterSpacing: '1px',
                    cursor: 'pointer',
                    textTransform: 'uppercase'
                  }}
                >
                  {showAddForm ? '[ CANCEL ]' : '[ + NEW PART ]'}
                </button>
              </>
            )}
          </div>
        </header>

        {isAdmin && showUserMgmt && (
          <div style={{
            backgroundColor: '#121212',
            border: '1px solid #f59e0b',
            padding: '16px',
            marginBottom: '20px'
          }}>
            <div style={{ fontSize: '11px', color: '#f59e0b', fontWeight: 'bold', letterSpacing: '1px', marginBottom: '12px', textTransform: 'uppercase' }}>
              ADMIN CONTROL // USER DATABASE & DAILY CODE
            </div>

            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
              
              <div style={{
                backgroundColor: '#0a0a0a',
                border: '1px solid #333',
                padding: '12px',
                minWidth: '220px'
              }}>
                <div style={{ fontSize: '10px', color: '#888' }}>TODAYS DAILY ANIMAL CODE:</div>
                <div style={{ fontSize: '20px', color: '#22c55e', fontWeight: 'bold', marginTop: '4px' }}>
                  {dailyCode}
                </div>
              </div>

              <form onSubmit={handleSaveUser} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', flex: '1' }}>
                <input
                  type="text"
                  placeholder="USERNAME"
                  value={editUsername}
                  onChange={e => setEditUsername(e.target.value)}
                  style={{ ...inputStyle, width: '160px' }}
                  required
                />
                <input
                  type="text"
                  placeholder="PASSWORD / PIN"
                  value={editUserPass}
                  onChange={e => setEditUserPass(e.target.value)}
                  style={{ ...inputStyle, width: '160px' }}
                  required
                />
                <button type="submit" style={{
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  padding: '10px 16px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}>
                  {editUserId ? 'UPDATE USER' : '+ ADD USER'}
                </button>
                {editUserId && (
                  <button
                    type="button"
                    onClick={() => { setEditUserId(''); setEditUsername(''); setEditUserPass(''); }}
                    style={{ backgroundColor: '#262626', color: '#fff', border: 'none', padding: '10px' }}
                  >
                    RESET
                  </button>
                )}
              </form>
            </div>

            <div style={{ marginTop: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {users.map(u => (
                <div key={u.id} style={{
                  backgroundColor: '#0a0a0a',
                  border: '1px solid #333',
                  padding: '8px 12px',
                  fontSize: '11px',
                  display: 'flex',
                  gap: '10px',
                  alignItems: 'center'
                }}>
                  <span><strong>{u.username}</strong></span>
                  <button
                    onClick={() => {
                      setEditUserId(u.id);
                      setEditUsername(u.username);
                      setEditUserPass('');
                    }}
                    style={{ backgroundColor: '#38bdf8', color: '#000', border: 'none', padding: '2px 6px', fontSize: '9px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    EDIT
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {showCheckInModal && (
          <div style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <form onSubmit={handleCheckInSubmit} style={{
              backgroundColor: '#121212',
              border: '2px solid #22c55e',
              padding: '24px',
              width: '100%',
              maxWidth: '380px'
            }}>
              <div style={{ fontSize: '12px', color: '#22c55e', letterSpacing: '1px', marginBottom: '8px', fontWeight: 'bold' }}>
                DAILY ATTENDANCE VERIFICATION
              </div>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#ffffff' }}>ENTER ANIMAL CODE</h3>
              
              <div style={{ fontSize: '11px', color: '#888', marginBottom: '16px' }}>
                ACTIVE USER: <span style={{ color: '#38bdf8' }}>{currentUser ? currentUser : 'NOT LOGGED IN'}</span>
              </div>

              <input
                type="text"
                placeholder="ENTER TODAY'S ANIMAL..."
                value={animalInput}
                onChange={e => setAnimalInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#0a0a0a',
                  color: '#ffffff',
                  border: checkInMsg.error ? '1px solid #ef4444' : '1px solid #333',
                  borderRadius: '0px',
                  fontSize: '14px',
                  marginBottom: '12px',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit',
                  textTransform: 'uppercase'
                }}
                autoFocus
              />

              {checkInMsg.text && (
                <div style={{
                  color: checkInMsg.error ? '#ef4444' : '#22c55e',
                  fontSize: '11px',
                  marginBottom: '12px',
                  fontWeight: 'bold'
                }}>
                  {checkInMsg.text}
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="submit"
                  style={{
                    flex: '1',
                    backgroundColor: '#22c55e',
                    color: '#000000',
                    border: 'none',
                    padding: '10px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    borderRadius: '0px',
                    textTransform: 'uppercase'
                  }}
                >
                  CONFIRM PRESENT
                </button>
                <button
                  type="button"
                  onClick={() => { setShowCheckInModal(false); setAnimalInput(''); setCheckInMsg({ text: '', error: false }); }}
                  style={{
                    backgroundColor: '#262626',
                    color: '#ffffff',
                    border: 'none',
                    padding: '10px 16px',
                    cursor: 'pointer',
                    borderRadius: '0px'
                  }}
                >
                  CANCEL
                </button>
              </div>
            </form>
          </div>
        )}

        {showUserModal && (
          <div style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <form onSubmit={handleUserLogin} style={{
              backgroundColor: '#121212',
              border: '2px solid #38bdf8',
              padding: '24px',
              width: '100%',
              maxWidth: '360px'
            }}>
              <div style={{ fontSize: '12px', color: '#38bdf8', letterSpacing: '1px', marginBottom: '8px', fontWeight: 'bold' }}>
                STUDENT / OPERATOR LOGIN
              </div>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', color: '#ffffff' }}>SELECT ACCOUNT</h3>
              
              <select
                value={selectedUserId}
                onChange={e => setSelectedUserId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#0a0a0a',
                  color: '#ffffff',
                  border: '1px solid #333',
                  borderRadius: '0px',
                  fontSize: '13px',
                  marginBottom: '12px',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit'
                }}
              >
                {users.length === 0 ? (
                  <option value="">NO USERS CONFIGURED (ADMIN SETUP REQUIRED)</option>
                ) : (
                  users.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.username}
                    </option>
                  ))
                )}
              </select>

              <input
                type="password"
                placeholder="ENTER USER PASSWORD / PIN"
                value={userPassInput}
                onChange={e => setUserPassInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#0a0a0a',
                  color: '#ffffff',
                  border: userLoginError ? '1px solid #ef4444' : '1px solid #333',
                  borderRadius: '0px',
                  fontSize: '14px',
                  marginBottom: '16px',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit'
                }}
                autoFocus
              />

              {userLoginError && (
                <div style={{ color: '#ef4444', fontSize: '11px', marginBottom: '12px' }}>
                  ERROR: INCORRECT PASSWORD FOR SELECTED USER.
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="submit"
                  style={{
                    flex: '1',
                    backgroundColor: '#38bdf8',
                    color: '#000000',
                    border: 'none',
                    padding: '10px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    borderRadius: '0px',
                    textTransform: 'uppercase'
                  }}
                >
                  START SESSION
                </button>
                <button
                  type="button"
                  onClick={() => { setShowUserModal(false); setUserLoginError(false); }}
                  style={{
                    backgroundColor: '#262626',
                    color: '#ffffff',
                    border: 'none',
                    padding: '10px 16px',
                    cursor: 'pointer',
                    borderRadius: '0px'
                  }}
                >
                  CANCEL
                </button>
              </div>
            </form>
          </div>
        )}

        {showAdminModal && (
          <div style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <form onSubmit={handleAdminLogin} style={{
              backgroundColor: '#121212',
              border: '2px solid #f59e0b',
              padding: '24px',
              width: '100%',
              maxWidth: '360px'
            }}>
              <div style={{ fontSize: '12px', color: '#f59e0b', letterSpacing: '1px', marginBottom: '8px', fontWeight: 'bold' }}>
                SECURITY AUTHENTICATION
              </div>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', color: '#ffffff' }}>ENTER ADMIN PASSWORD</h3>
              
              <input
                type="password"
                placeholder="PASSWORD (DEFAULT: admin)"
                value={adminPassInput}
                onChange={e => setAdminPassInput(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#0a0a0a',
                  color: '#ffffff',
                  border: adminError ? '1px solid #ef4444' : '1px solid #333',
                  borderRadius: '0px',
                  fontSize: '14px',
                  marginBottom: '12px',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit'
                }}
                autoFocus
              />

              {adminError && (
                <div style={{ color: '#ef4444', fontSize: '11px', marginBottom: '12px' }}>
                  ERROR: INVALID ACCESS CODE.
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="submit"
                  style={{
                    flex: '1',
                    backgroundColor: '#f59e0b',
                    color: '#000000',
                    border: 'none',
                    padding: '10px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    borderRadius: '0px',
                    textTransform: 'uppercase'
                  }}
                >
                  AUTHENTICATE
                </button>
                <button
                  type="button"
                  onClick={() => { setShowAdminModal(false); setAdminError(false); }}
                  style={{
                    backgroundColor: '#262626',
                    color: '#ffffff',
                    border: 'none',
                    padding: '10px 16px',
                    cursor: 'pointer',
                    borderRadius: '0px'
                  }}
                >
                  CANCEL
                </button>
              </div>
            </form>
          </div>
        )}

        {showAddForm && isAdmin && (
          <form onSubmit={handleAddNewItem} style={{
            backgroundColor: '#121212',
            border: '1px solid #2563eb',
            padding: '16px',
            marginBottom: '20px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px'
          }}>
            <input
              type="text"
              placeholder="PART NAME"
              value={newItemName}
              onChange={e => setNewItemName(e.target.value)}
              style={inputStyle}
              required
            />
            <select
              value={newItemCategory}
              onChange={e => setNewItemCategory(e.target.value)}
              style={inputStyle}
            >
              {categories.filter(c => c !== 'ALL').map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="BIN LOCATION"
              value={newItemBin}
              onChange={e => setNewItemBin(e.target.value)}
              style={inputStyle}
            />
            <input
              type="number"
              placeholder="INITIAL QTY"
              value={newItemQty}
              onChange={e => setNewItemQty(e.target.value)}
              style={inputStyle}
              required
            />
            <select
              value={newItemUnit}
              onChange={e => setNewItemUnit(e.target.value)}
              style={inputStyle}
            >
              <option value="PCS">PCS</option>
              <option value="FT">FT</option>
              <option value="PACKS">PACKS</option>
              <option value="BOXES">BOXES</option>
            </select>
            <button
              type="submit"
              style={{
                backgroundColor: '#16a34a',
                color: '#ffffff',
                border: 'none',
                padding: '10px',
                fontWeight: 'bold',
                letterSpacing: '1px',
                cursor: 'pointer',
                textTransform: 'uppercase',
                borderRadius: '0px'
              }}
            >
              SAVE TO GOOGLE SHEETS
            </button>
          </form>
        )}

        <div style={{ marginBottom: '24px' }}>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="TYPE PART NAME, CATEGORY, OR BIN LOCATION..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '16px',
              fontSize: '18px',
              backgroundColor: '#121212',
              color: '#38bdf8',
              border: '1px solid #333',
              borderRadius: '0px',
              outline: 'none',
              boxSizing: 'border-box',
              fontFamily: 'inherit',
              letterSpacing: '1px',
              textTransform: 'uppercase',
              marginBottom: '12px'
            }}
          />

          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '8px' }}>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  backgroundColor: selectedCategory === cat ? '#38bdf8' : '#121212',
                  color: selectedCategory === cat ? '#000000' : '#888888',
                  border: '1px solid #262626',
                  borderRadius: '0px',
                  padding: '6px 12px',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  letterSpacing: '1px',
                  whiteSpace: 'nowrap'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 340px',
          gap: '20px',
          alignItems: 'start'
        }} className="responsive-grid">

          <div>
            <div style={{ fontSize: '11px', color: '#888', marginBottom: '10px', letterSpacing: '1px', textTransform: 'uppercase' }}>
              MATCHING RECORDS ({filteredItems.length}) // ACTIVE SESSION: {currentUser ? currentUser : 'GUEST'}
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
              gap: '12px'
            }}>
              {filteredItems.map(item => {
                const isLow = item.qty <= item.min;
                const customQtyVal = customQtyMap[item.id] !== undefined ? customQtyMap[item.id] : '';

                return (
                  <div
                    key={item.id}
                    style={{
                      backgroundColor: '#121212',
                      border: isLow ? '1px solid #ef4444' : '1px solid #262626',
                      borderRadius: '0px',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      position: 'relative'
                    }}
                  >
                    {isLow && (
                      <div style={{
                        position: 'absolute',
                        top: '0',
                        right: '0',
                        backgroundColor: '#ef4444',
                        color: '#000000',
                        fontSize: '9px',
                        fontWeight: '900',
                        padding: '2px 6px',
                        letterSpacing: '1px',
                        textTransform: 'uppercase'
                      }}>
                        CRITICAL STOCK
                      </div>
                    )}

                    <div>
                      <div style={{ fontSize: '10px', color: '#888', letterSpacing: '1px', textTransform: 'uppercase' }}>
                        {item.category} // {item.bin}
                      </div>
                      <h3 style={{
                        margin: '6px 0 12px 0',
                        fontSize: '15px',
                        color: '#ffffff',
                        fontWeight: 'bold',
                        letterSpacing: '0.5px'
                      }}>
                        {item.name}
                      </h3>
                    </div>

                    <div>
                      <div style={{
                        display: 'flex',
                        justify: 'space-between',
                        alignItems: 'baseline',
                        marginBottom: '12px',
                        paddingBottom: '8px',
                        borderBottom: '1px solid #222'
                      }}>
                        <span style={{ fontSize: '10px', color: '#666', letterSpacing: '1px', flexShrink: 0 }}>QTY AVAILABLE</span>
                        <span style={{
                          fontSize: '22px',
                          fontWeight: 'bold',
                          color: isLow ? '#ef4444' : '#38bdf8'
                        }}>
                          {item.qty} <span style={{ fontSize: '11px', color: '#888', marginLeft: '6px' }}>{item.unit}</span>
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '6px', marginBottom: isAdmin ? '8px' : '0' }}>
                        <button onClick={() => handleCheckout(item, 1)} style={actionBtnStyle('#dc2626')}>
                          -1 {item.unit}
                        </button>

                        <div style={{ display: 'flex', flex: '1.5', gap: '4px' }}>
                          <input
                            type="number"
                            min="1"
                            placeholder="QTY N"
                            value={customQtyVal}
                            onChange={e => setCustomQtyMap({ ...customQtyMap, [item.id]: e.target.value })}
                            style={{
                              width: '50px',
                              backgroundColor: '#0a0a0a',
                              color: '#ffffff',
                              border: '1px solid #333',
                              padding: '4px',
                              fontSize: '11px',
                              textAlign: 'center',
                              fontFamily: 'inherit'
                            }}
                          />
                          <button
                            onClick={() => handleCheckout(item, customQtyVal || 1)}
                            style={{ ...actionBtnStyle('#991b1b'), flex: '1' }}
                          >
                            -N
                          </button>
                        </div>
                      </div>

                      {isAdmin && (
                        <div style={{
                          display: 'flex',
                          gap: '6px',
                          paddingTop: '8px',
                          borderTop: '1px dashed #333'
                        }}>
                          <span style={{ fontSize: '10px', color: '#22c55e', alignSelf: 'center', minWidth: '45px' }}>ADD:</span>
                          <button onClick={() => handleRestock(item, 1)} style={adminBtnStyle('#16a34a')}>+1</button>
                          <button onClick={() => handleRestock(item, 5)} style={adminBtnStyle('#15803d')}>+5</button>
                          <button onClick={() => handleDeleteItem(item)} style={adminBtnStyle('#450a0a')}>DEL</button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            <div style={{
              backgroundColor: '#121212',
              border: '1px solid #262626',
              borderRadius: '0px',
              padding: '16px'
            }}>
              <div style={{
                fontSize: '11px',
                color: '#f59e0b',
                fontWeight: 'bold',
                letterSpacing: '1px',
                marginBottom: '12px',
                textTransform: 'uppercase',
                borderBottom: '1px solid #222',
                paddingBottom: '8px'
              }}>
                GLOBAL AUDIT LOG (SHEETS)
              </div>

              {logs.length === 0 ? (
                <div style={{ fontSize: '12px', color: '#555' }}>
                  NO TRANSACTIONS LOGGED.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto' }}>
                  {logs.map(log => (
                    <div key={log.id} style={{
                      fontSize: '11px',
                      color: '#aaa',
                      borderBottom: '1px solid #1a1a1a',
                      paddingBottom: '6px'
                    }}>
                      <div style={{ color: '#666', fontSize: '9px' }}>[{log.time}]</div>
                      <div style={{ color: '#e5e5e5', marginTop: '2px' }}>{log.text}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{
              backgroundColor: '#121212',
              border: '1px solid #262626',
              borderRadius: '0px',
              padding: '16px'
            }}>
              <div style={{
                fontSize: '11px',
                color: '#22c55e',
                fontWeight: 'bold',
                letterSpacing: '1px',
                marginBottom: '12px',
                textTransform: 'uppercase',
                borderBottom: '1px solid #222',
                paddingBottom: '8px'
              }}>
                ATTENDANCE RECORDS (TAB 3)
              </div>

              {attendance.length === 0 ? (
                <div style={{ fontSize: '12px', color: '#555' }}>
                  NO ATTENDANCE CHECK-INS TODAY.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto' }}>
                  {attendance.map(att => (
                    <div key={att.id} style={{
                      fontSize: '11px',
                      borderBottom: '1px solid #1a1a1a',
                      paddingBottom: '6px',
                      display: 'flex',
                      justify: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div>
                        <div style={{ color: '#22c55e', fontWeight: 'bold' }}>{att.userName}</div>
                        <div style={{ color: '#666', fontSize: '9px' }}>{att.date} @ {att.time}</div>
                      </div>
                      <span style={{ fontSize: '9px', backgroundColor: '#15803d', color: '#fff', padding: '2px 4px' }}>
                        {att.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .responsive-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

const inputStyle = {
  backgroundColor: '#0a0a0a',
  color: '#ffffff',
  border: '1px solid #333',
  borderRadius: '0px',
  padding: '10px',
  fontSize: '12px',
  fontFamily: 'inherit',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box'
};

function actionBtnStyle(bgColor) {
  return {
    flex: '1',
    backgroundColor: bgColor,
    color: '#ffffff',
    border: 'none',
    borderRadius: '0px',
    padding: '6px 4px',
    fontSize: '11px',
    fontWeight: 'bold',
    cursor: 'pointer',
    letterSpacing: '0.5px'
  };
}

function adminBtnStyle(bgColor) {
  return {
    flex: '1',
    backgroundColor: bgColor,
    color: '#ffffff',
    border: '1px solid #333',
    borderRadius: '0px',
    padding: '4px',
    fontSize: '10px',
    fontWeight: 'bold',
    cursor: 'pointer'
  };
}