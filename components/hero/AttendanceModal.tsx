
import React, { useState, useEffect } from 'react';
import { CalendarCheck, X, Check, Loader2, Plus, Clock, CalendarDays, HeartHandshake } from 'lucide-react';
import { GOOGLE_SCRIPT_URL } from '../../data/constants';
import { useLanguage } from '../../contexts/LanguageContext';

export const AttendanceModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const { t, language } = useLanguage();
  const fontClass = language === 'ta' ? 'font-tamil' : language === 'ur' ? 'font-urdu' : 'font-heading';

  // Tagging State for Members
  const [members, setMembers] = useState<string[]>([]);
  const [memberInput, setMemberInput] = useState('');

  // Dropdown States
  const [relationSelect, setRelationSelect] = useState('');
  const [customRelation, setCustomRelation] = useState('');

  const [formData, setFormData] = useState({
    familyName: '',
    nikahArrivalTime: '',
    valimaArrivalTime: '',
    toNikah: false,
    toValima: false,
    whichSide: 'groom', 
  });

  const NIKAH_TIME_SLOTS = [
      t('selectTime'),
      "4:30 PM (Early Arrival)",
      "4:45 PM (Nikah Ceremony)",
      "5:30 PM (Khutbah & Dua)",
      "6:30 PM (Before Dinner)",
      "7:00 PM (Wedding Dinner)",
      "After 8:00 PM"
  ];

  const VALIMA_TIME_SLOTS = [
      t('selectTime'),
      "12:30 PM (Reception & Lunch)",
      "1:00 PM (Couple Entry)",
      "1:30 PM (Meet & Greet & Feast)",
      "After 2:00 PM"
  ];

  const RELATION_OPTIONS = [
      t('selectRelation'),
      "Immediate Family",
      "Relative",
      "Friend",
      "Colleague",
      "Neighbor",
      "Other"
  ];

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
  }, [isOpen]);

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (memberInput.trim()) {
        if (members.length < 10) {
            setMembers([...members, memberInput.trim()]);
            setMemberInput('');
        }
    }
  };

  const removeMember = (index: number) => {
    setMembers(members.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.familyName || (!formData.toNikah && !formData.toValima)) return;

    // Use selected relation or custom input
    const finalRelation = relationSelect === 'Other' ? customRelation : relationSelect;

    setIsSubmitting(true);
    
    // Construct payload matching the Google Sheet script expectations
    const payload = {
        sheet: "Sheet3",
        action: "add",
        FamilyName: formData.familyName,
        // Send specific times if attending, else empty
        ValimaArrivalTime: formData.toValima ? formData.valimaArrivalTime : "",
        NikahArrivalTime: formData.toNikah ? formData.nikahArrivalTime : "",
        ToValima: formData.toValima ? "Yes" : "No",
        ToNikkah: formData.toNikah ? "Yes" : "No",
        FamilyMembers: members.join(','), // Send names as comma separated string
        WhichSide: formData.whichSide,
        Relation: finalRelation
    };

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        
        setIsSuccess(true);
        setTimeout(() => {
            setIsSuccess(false);
            onClose();
            // Reset Form
            setFormData({
                familyName: '',
                nikahArrivalTime: '',
                valimaArrivalTime: '',
                toNikah: false,
                toValima: false,
                whichSide: 'groom'
            });
            setMembers([]);
            setRelationSelect('');
            setCustomRelation('');
        }, 2000);
    } catch (error) {
        console.error("Error submitting form", error);
        alert("Something went wrong. Please try again.");
    } finally {
        setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-deepGreen-900/95 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative w-full max-w-xl bg-cream rounded-3xl shadow-2xl overflow-hidden animate-fade-in-up border border-gold-400/30 flex flex-col max-h-[90vh]">
        <div className="bg-deepGreen-900 p-6 flex justify-between items-center border-b border-gold-400/20 shrink-0">
            <div className="flex items-center gap-3">
                <CalendarCheck className="w-6 h-6 text-gold-400" />
                <h2 className={`${fontClass} text-xl md:text-2xl text-gold-100`}>{t('markPresenceTitle')}</h2>
            </div>
            <button onClick={onClose} className="text-gold-200 hover:text-white transition">
                <X className="w-6 h-6" />
            </button>
        </div>

        <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar">
            {isSuccess ? (
                <div className="flex flex-col items-center justify-center py-12 text-center animate-fade-in">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                        <Check className="w-10 h-10 text-green-600" />
                    </div>
                    <h3 className={`${fontClass} text-3xl text-deepGreen-900 mb-2`}>{t('thankYou')}</h3>
                    <p className="text-gray-600 font-serif italic">{t('responseRecorded')}</p>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                    
                    {/* Welcome Message Block */}
                    <div className="bg-gold-50 p-4 rounded-xl border border-gold-200 flex gap-3 items-start">
                        <HeartHandshake className="w-6 h-6 text-gold-600 shrink-0 mt-0.5" />
                        <p className={`text-deepGreen-900 text-sm italic ${fontClass}`}>
                            {t('attendanceSubtitle')}
                        </p>
                    </div>

                    {/* Family Name */}
                    <div>
                        <label className={`block text-sm font-bold text-deepGreen-900 uppercase tracking-wide mb-1.5 ${fontClass}`}>{t('familyGroupName')}</label>
                        <p className={`text-xs text-gray-500 mb-2 italic ${fontClass}`}>{t('howToDisplay')}</p>
                        <input 
                            type="text" 
                            required
                            value={formData.familyName}
                            onChange={(e) => setFormData({...formData, familyName: e.target.value})}
                            placeholder="e.g. The Khan Family"
                            className="w-full bg-white border border-gray-300 rounded-lg p-3 text-deepGreen-900 focus:outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 transition"
                        />
                    </div>

                    {/* Member Tagging */}
                    <div>
                        <label className={`block text-sm font-bold text-deepGreen-900 uppercase tracking-wide mb-1.5 ${fontClass}`}>{t('memberNames')}</label>
                        <div className="flex gap-2 mb-3">
                            <input 
                                type="text" 
                                value={memberInput}
                                onChange={(e) => setMemberInput(e.target.value)}
                                placeholder={t('memberNamesPlaceholder')}
                                className="flex-1 bg-white border border-gray-300 rounded-lg p-3 text-deepGreen-900 focus:outline-none focus:border-gold-400 transition"
                                onKeyDown={(e) => e.key === 'Enter' && handleAddMember(e)}
                            />
                            <button 
                                type="button"
                                onClick={handleAddMember}
                                className="bg-deepGreen-800 text-gold-100 px-4 rounded-lg hover:bg-deepGreen-900 transition"
                            >
                                <Plus className="w-5 h-5" />
                            </button>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 mb-2">
                            {members.map((m, i) => (
                                <span key={i} className="bg-gold-100 text-deepGreen-900 px-3 py-1 rounded-full text-sm flex items-center gap-1 border border-gold-400/20">
                                    {m}
                                    <button type="button" onClick={() => removeMember(i)} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                                </span>
                            ))}
                        </div>
                        <p className={`text-xs text-gray-500 text-right ${fontClass}`}>{t('totalCount')}: {members.length}</p>
                    </div>

                    {/* Relation Dropdown */}
                    <div>
                         <label className={`block text-sm font-bold text-deepGreen-900 uppercase tracking-wide mb-1.5 ${fontClass}`}>{t('relationLabel')}</label>
                         <select 
                            value={relationSelect}
                            onChange={(e) => setRelationSelect(e.target.value)}
                            className="w-full bg-white border border-gray-300 rounded-lg p-3 text-deepGreen-900 focus:outline-none focus:border-gold-400 mb-2 transition"
                         >
                             {RELATION_OPTIONS.map((opt) => (
                                 <option key={opt} value={opt === t('selectRelation') ? '' : opt}>{opt}</option>
                             ))}
                         </select>
                         
                         {relationSelect === 'Other' && (
                             <input 
                                type="text" 
                                value={customRelation}
                                onChange={(e) => setCustomRelation(e.target.value)}
                                placeholder="Please specify relation..."
                                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-deepGreen-900 focus:outline-none focus:border-gold-400 transition animate-fade-in"
                             />
                         )}
                    </div>

                    {/* Events Selection */}
                    <div>
                        <label className={`block text-sm font-bold text-deepGreen-900 uppercase tracking-wide mb-3 ${fontClass}`}>{t('eventsAttending')}</label>
                        <div className="grid grid-cols-1 gap-4">
                            
                            {/* Nikah Selection */}
                            <div className={`border rounded-xl p-4 transition-all duration-300 ${formData.toNikah ? 'bg-gold-50 border-gold-400 shadow-md' : 'bg-gray-50 border-gray-200'}`}>
                                <div className="flex items-center gap-3 mb-2">
                                    <input 
                                        type="checkbox"
                                        id="nikah"
                                        checked={formData.toNikah}
                                        onChange={(e) => setFormData({...formData, toNikah: e.target.checked})}
                                        className="w-5 h-5 text-gold-600 rounded focus:ring-gold-500 border-gray-300"
                                    />
                                    <label htmlFor="nikah" className={`font-heading font-bold text-deepGreen-900 cursor-pointer ${fontClass}`}>
                                        {t('nikahEventLabel')}
                                    </label>
                                </div>
                                
                                {formData.toNikah && (
                                    <div className="ml-8 mt-3 animate-fade-in">
                                        <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                                            <Clock className="w-3 h-3" /> {t('arrivalTime')}
                                        </div>
                                        <select 
                                            value={formData.nikahArrivalTime}
                                            onChange={(e) => setFormData({...formData, nikahArrivalTime: e.target.value})}
                                            className="w-full bg-white border border-gold-200 rounded-lg p-2 text-sm focus:outline-none focus:border-gold-400"
                                        >
                                            {NIKAH_TIME_SLOTS.map((slot) => (
                                                <option key={slot} value={slot === t('selectTime') ? '' : slot}>{slot}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>

                            {/* Valima Selection */}
                            <div className={`border rounded-xl p-4 transition-all duration-300 ${formData.toValima ? 'bg-gold-50 border-gold-400 shadow-md' : 'bg-gray-50 border-gray-200'}`}>
                                <div className="flex items-center gap-3 mb-2">
                                    <input 
                                        type="checkbox"
                                        id="valima"
                                        checked={formData.toValima}
                                        onChange={(e) => setFormData({...formData, toValima: e.target.checked})}
                                        className="w-5 h-5 text-gold-600 rounded focus:ring-gold-500 border-gray-300"
                                    />
                                    <label htmlFor="valima" className={`font-heading font-bold text-deepGreen-900 cursor-pointer ${fontClass}`}>
                                        {t('valimaEventLabel')}
                                    </label>
                                </div>
                                
                                {formData.toValima && (
                                    <div className="ml-8 mt-3 animate-fade-in">
                                        <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                                            <Clock className="w-3 h-3" /> {t('arrivalTime')}
                                        </div>
                                        <select 
                                            value={formData.valimaArrivalTime}
                                            onChange={(e) => setFormData({...formData, valimaArrivalTime: e.target.value})}
                                            className="w-full bg-white border border-gold-200 rounded-lg p-2 text-sm focus:outline-none focus:border-gold-400"
                                        >
                                            {VALIMA_TIME_SLOTS.map((slot) => (
                                                <option key={slot} value={slot === t('selectTime') ? '' : slot}>{slot}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Which Side */}
                    <div>
                         <label className={`block text-sm font-bold text-deepGreen-900 uppercase tracking-wide mb-1.5 ${fontClass}`}>{t('whichSide')}</label>
                         <div className="flex gap-4">
                            <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${formData.whichSide === 'groom' ? 'bg-deepGreen-900 text-gold-100 border-deepGreen-900' : 'bg-white border-gray-200 text-gray-500 hover:border-gold-400'}`}>
                                <input 
                                    type="radio" 
                                    name="side" 
                                    value="groom"
                                    checked={formData.whichSide === 'groom'}
                                    onChange={(e) => setFormData({...formData, whichSide: 'groom'})}
                                    className="hidden"
                                />
                                <span className={fontClass}>{t('groomSide')}</span>
                            </label>
                            <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${formData.whichSide === 'bride' ? 'bg-deepGreen-900 text-gold-100 border-deepGreen-900' : 'bg-white border-gray-200 text-gray-500 hover:border-gold-400'}`}>
                                <input 
                                    type="radio" 
                                    name="side" 
                                    value="bride"
                                    checked={formData.whichSide === 'bride'}
                                    onChange={(e) => setFormData({...formData, whichSide: 'bride'})}
                                    className="hidden"
                                />
                                <span className={fontClass}>{t('brideSide')}</span>
                            </label>
                         </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={isSubmitting}
                        className={`w-full bg-gold-400 text-deepGreen-900 py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-gold-500 transition shadow-lg transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${fontClass}`}
                    >
                        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                        {isSubmitting ? t('submitting') : t('confirmPresence')}
                    </button>
                </form>
            )}
        </div>
      </div>
    </div>
  );
};
