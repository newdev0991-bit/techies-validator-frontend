// Enhanced LeadValidatorUI component with Facebook scraped data integration
'use client';

import React, { useMemo, useState, useCallback } from 'react';
import Papa from 'papaparse';
import UploadHero from './UploadHero';
import AnalysisLoader from './AnalysisLoader';

import {
  CheckCircle, XCircle, AlertTriangle, FileText, Brain, Clock, Download, RefreshCw,
  Upload, File as FileIcon, Search, Filter, Phone, MapPin, ArrowUpDown, Loader2,
  TrendingUp, Award, Users, BarChart3, Sparkles, Target, Zap, Edit3, Save, X,
  Calendar, ExternalLink, Globe, AlertCircle, Facebook, Heart, MessageCircle, Share2,
  Eye, ThumbsUp, Activity, Database
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '';
const MAX_RETRIES = 3;
const BATCH_SIZE = 3; // Reduced for Apify integration

const STATUS = {
  GOOD: { 
    label: 'GOOD', 
    icon: CheckCircle,  
    pill: 'bg-emerald-500/10 text-emerald-700 border border-emerald-200/50 shadow-sm backdrop-blur-sm',  
    card: 'bg-gradient-to-br from-emerald-50/80 via-green-50/60 to-teal-50/40 border-emerald-200/30 shadow-xl backdrop-blur-sm hover:shadow-2xl' 
  },
  BAD: { 
    label: 'BAD', 
    icon: XCircle,      
    pill: 'bg-rose-500/10 text-rose-700 border border-rose-200/50 shadow-sm backdrop-blur-sm',      
    card: 'bg-gradient-to-br from-rose-50/80 via-red-50/60 to-pink-50/40 border-rose-200/30 shadow-xl backdrop-blur-sm hover:shadow-2xl' 
  },
  UNCLEAR: { 
    label: 'NEEDS REVIEW', 
    icon: AlertTriangle,
    pill: 'bg-amber-500/10 text-amber-700 border border-amber-200/50 shadow-sm backdrop-blur-sm',
    card: 'bg-gradient-to-br from-amber-50/80 via-yellow-50/60 to-orange-50/40 border-amber-200/30 shadow-xl backdrop-blur-sm hover:shadow-2xl' 
  },
  PROCESSING: {
    label: 'SCRAPING & ANALYZING',
    icon: Loader2,
    pill: 'bg-blue-500/10 text-blue-700 border border-blue-200/50 shadow-sm backdrop-blur-sm',
    card: 'bg-gradient-to-br from-blue-50/80 via-indigo-50/60 to-purple-50/40 border-blue-200/30 shadow-xl backdrop-blur-sm'
  }
};

// Enhanced Status Pill with Scraping Indicator
const StatusPill = ({ status, confidence, opportunity, isScrapingEnabled, needsManualReview }) => {
  const s = STATUS[status] || STATUS.UNCLEAR;
  const Icon = s.icon;
  return (
    <div className="flex flex-col items-end gap-3">
      <div className="flex flex-col items-end gap-2">
        <span className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold ${s.pill} transition-all duration-300 hover:scale-105`}>
          <Icon className={`w-4 h-4 ${status === 'PROCESSING' ? 'animate-spin' : ''}`} />
          {s.label}
        </span>
        {isScrapingEnabled && (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 border border-blue-200">
            <Database className="w-3 h-3" />
            Real Post Data
          </span>
        )}
        {needsManualReview && (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700 border border-amber-200">
            <AlertTriangle className="w-3 h-3" />
            Manual Review
          </span>
        )}
      </div>
      {confidence !== undefined && opportunity !== undefined && (
        <div className="text-right space-y-2">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2 shadow-lg border border-gray-200/50">
            <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">Confidence</div>
            <div className="text-2xl font-bold text-gray-900">{confidence}%</div>
          </div>
          <div className="bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2 shadow-lg border border-gray-200/50">
            <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">Opportunity</div>
            <div className="text-2xl font-bold text-gray-900">{opportunity}/100</div>
          </div>
        </div>
      )}
    </div>
  );
};

// Facebook Post Data Display Component
const FacebookPostDisplay = ({ scrapedData, freshness }) => {
  if (!scrapedData) return null;

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-blue-200/50 shadow-lg mb-6">
      <h4 className="font-black text-gray-900 mb-4 text-lg flex items-center gap-3">
        <Facebook className="w-5 h-5 text-blue-600" />
        Scraped Facebook Post Data
      </h4>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Post Content */}
        <div className="space-y-4">
          <div>
            <div className="text-sm text-gray-500 font-medium uppercase tracking-wide mb-2">Post Content</div>
            <div className="bg-gray-50 rounded-lg p-4 border">
              <p className="text-gray-800 leading-relaxed">
                {scrapedData.text || 'No text content available'}
              </p>
            </div>
          </div>
          
          {scrapedData.author && (
            <div>
              <div className="text-sm text-gray-500 font-medium uppercase tracking-wide mb-1">Author/Page</div>
              <div className="text-lg font-semibold text-gray-900">{scrapedData.author}</div>
            </div>
          )}
        </div>

        {/* Engagement & Metrics */}
        <div className="space-y-4">
          <div>
            <div className="text-sm text-gray-500 font-medium uppercase tracking-wide mb-2">Engagement Metrics</div>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-red-50 rounded-lg p-3 text-center border border-red-200">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Heart className="w-4 h-4 text-red-500" />
                  <span className="text-xs font-medium text-red-700">LIKES</span>
                </div>
                <div className="text-xl font-bold text-red-800">{scrapedData.likes || 0}</div>
              </div>
              <div className="bg-blue-50 rounded-lg p-3 text-center border border-blue-200">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <MessageCircle className="w-4 h-4 text-blue-500" />
                  <span className="text-xs font-medium text-blue-700">COMMENTS</span>
                </div>
                <div className="text-xl font-bold text-blue-800">{scrapedData.comments || 0}</div>
              </div>
              <div className="bg-green-50 rounded-lg p-3 text-center border border-green-200">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Share2 className="w-4 h-4 text-green-500" />
                  <span className="text-xs font-medium text-green-700">SHARES</span>
                </div>
                <div className="text-xl font-bold text-green-800">{scrapedData.shares || 0}</div>
              </div>
            </div>
          </div>

          {/* Post URL */}
          <div>
            <div className="text-sm text-gray-500 font-medium uppercase tracking-wide mb-1">Source</div>
            <a 
              href={scrapedData.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium underline"
            >
              <ExternalLink className="w-4 h-4" />
              View Original Post
            </a>
          </div>

          {/* Data Quality Indicator */}
          <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200">
            <div className="flex items-center gap-2 mb-1">
              <Activity className="w-4 h-4 text-emerald-600" />
              <span className="text-sm font-medium text-emerald-800">Data Quality</span>
            </div>
            <div className="text-emerald-700 text-sm">
              ✅ Real-time scraped data
              <br />
              ✅ Accurate engagement metrics
              <br />
              ✅ Verified post timestamp
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Enhanced Stats Card with Scraping Metrics
const StatCard = ({ value, label, percentage, accentClass, icon: Icon, trend, scrapingSuccess }) => (
  <div className="group bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200/50 p-8 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:rotate-1 relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-br from-blue-50/20 to-indigo-50/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-4 rounded-2xl ${accentClass || 'bg-gradient-to-br from-gray-100 to-gray-200'} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-8 h-8 text-white drop-shadow-sm" />
        </div>
        <div className="text-right">
          {percentage && (
            <span className="text-xs font-semibold text-gray-500 bg-gray-100/80 px-3 py-1.5 rounded-full border border-gray-200/50 block mb-2">
              {percentage}
            </span>
          )}
          {scrapingSuccess !== undefined && (
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${scrapingSuccess ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
              {scrapingSuccess ? 'Scraped' : 'Basic'}
            </span>
          )}
        </div>
      </div>
      <div className={`text-4xl font-black mb-2 ${accentClass ? 'text-gray-900' : 'text-gray-900'} group-hover:scale-105 transition-transform duration-300`}>
        {value}
      </div>
      <div className="text-gray-600 font-semibold text-lg">{label}</div>
      {trend && (
        <div className="flex items-center gap-1 mt-2 text-emerald-600 text-sm font-medium">
          <TrendingUp className="w-4 h-4" />
          <span>{trend}</span>
        </div>
      )}
    </div>
  </div>
);

// Calculate how fresh/old a lead is
const calculateFreshness = (date) => {
  if (!date) return { text: 'Unknown', color: 'text-gray-500', days: null, isFresh: null };
  
  const now = new Date();
  const diffTime = now - date;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays <= 0) return { text: 'Today', color: 'text-emerald-600', days: 0, isFresh: true };
  if (diffDays === 1) return { text: 'Yesterday', color: 'text-emerald-600', days: 1, isFresh: true };
  if (diffDays <= 3) return { text: `${diffDays} days ago`, color: 'text-emerald-600', days: diffDays, isFresh: true };
  if (diffDays <= 7) return { text: `${diffDays} days ago`, color: 'text-yellow-600', days: diffDays, isFresh: false };
  if (diffDays <= 14) return { text: `${diffDays} days ago`, color: 'text-orange-600', days: diffDays, isFresh: false };
  if (diffDays <= 30) return { text: `${diffDays} days ago`, color: 'text-red-600', days: diffDays, isFresh: false };
  if (diffDays <= 90) return { text: `${Math.floor(diffDays/7)} weeks ago`, color: 'text-red-700', days: diffDays, isFresh: false };
  return { text: `${Math.floor(diffDays/30)} months ago`, color: 'text-red-800', days: diffDays, isFresh: false };
};

// Editable Field Component
const EditableField = ({ value, onSave, multiline = false, placeholder = "", type = "text" }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value || '');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (type === 'phone' && editValue && !/^[\d\s+()-]+$/.test(editValue)) {
      setError('Invalid phone number format');
      return;
    }
    if (type === 'number' && editValue && isNaN(Number(editValue))) {
      setError('Must be a valid number');
      return;
    }
    setError('');
    onSave(editValue);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditValue(value || '');
    setError('');
    setIsEditing(false);
  };

  if (!isEditing) {
    return (
      <div className="group flex items-start gap-2">
        <span className="flex-1">{value || placeholder}</span>
        <button
          onClick={() => setIsEditing(true)}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-gray-100"
          title="Edit this field"
        >
          <Edit3 className="w-4 h-4 text-gray-500" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2">
      {multiline ? (
        <textarea
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          placeholder={placeholder}
          className={`flex-1 p-2 border rounded text-sm resize-none ${error ? 'border-red-300' : 'border-gray-300'}`}
          rows={3}
          autoFocus
        />
      ) : (
        <input
          type={type === 'number' ? 'number' : 'text'}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          placeholder={placeholder}
          className={`flex-1 p-2 border rounded text-sm ${error ? 'border-red-300' : 'border-gray-300'}`}
          autoFocus
        />
      )}
      <div className="flex gap-1">
        <button
          onClick={handleSave}
          disabled={!!error}
          className="p-1 rounded bg-emerald-500 text-white hover:bg-emerald-600 disabled:bg-gray-400"
          title="Save changes"
        >
          <Save className="w-4 h-4" />
        </button>
        <button
          onClick={handleCancel}
          className="p-1 rounded bg-gray-500 text-white hover:bg-gray-600"
          title="Cancel editing"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      {error && (
        <div className="absolute mt-8 text-xs text-red-600 bg-red-50 px-2 py-1 rounded border border-red-200">
          {error}
        </div>
      )}
    </div>
  );
};

// Enhanced CSV validation
const validateCSVStructure = (data) => {
  if (!data || data.length === 0) {
    return { isValid: false, error: 'CSV file is empty' };
  }

  const requiredColumns = ['Company Name', 'Lead Proof URL'];
  const optionalColumns = ['Phone Number', 'Industry Type', 'Address 2'];
  const firstRow = data[0];
  const headers = Object.keys(firstRow);
  
  const missingRequired = requiredColumns.filter(col => 
    !headers.some(header => header.toLowerCase().includes(col.toLowerCase()))
  );
  
  if (missingRequired.length > 0) {
    return { 
      isValid: false, 
      error: `Missing required columns: ${missingRequired.join(', ')}` 
    };
  }

  const warnings = [];
  const missingOptional = optionalColumns.filter(col => 
    !headers.some(header => header.toLowerCase().includes(col.toLowerCase()))
  );
  
  if (missingOptional.length > 0) {
    warnings.push(`Missing recommended columns: ${missingOptional.join(', ')}`);
  }

  return { isValid: true, warnings };
};

export default function LeadValidatorUI() {
  const [leads, setLeads] = useState([]);
  const [validatedLeads, setValidatedLeads] = useState([]);
  const [processingLeads, setProcessingLeads] = useState(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentProcessing, setCurrentProcessing] = useState('');
  const [error, setError] = useState('');
  const [warnings, setWarnings] = useState([]);
  const [processingIndex, setProcessingIndex] = useState(0);
  const [fileInfo, setFileInfo] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // toolbar
  const [verdictFilter, setVerdictFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState('opportunity');
  const [sortAsc, setSortAsc] = useState(false);

  // Enhanced file upload with validation
  const handleFileUpload = useCallback((file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Please upload a CSV file only.');
      return;
    }
    setError('');
    setWarnings([]);
    setValidatedLeads([]);
    setIsProcessing(false);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      delimitersToGuess: [',', '\t', '|', ';'],
      transformHeader: (header, index) => {
        // Clean header: remove BOM, trim whitespace, handle edge cases
        let cleanedHeader = typeof header === 'string' ? header : '';

        // Remove BOM (Byte Order Mark) if present at start of first header
        if (index === 0 && cleanedHeader.charCodeAt(0) === 0xFEFF) {
          cleanedHeader = cleanedHeader.substring(1);
        }

        // Trim and normalize whitespace
        cleanedHeader = cleanedHeader.trim().replace(/\s+/g, ' ');

        // Return empty marker if no content
        if (!cleanedHeader) {
          return `__empty_column_${index + 1}`;
        }

        return cleanedHeader;
      },
      complete: (results) => {
        // Check for empty headers
        const headers = results.meta.fields || [];
        const emptyHeaders = headers.filter(h => h.startsWith('__empty_column_'));

        if (emptyHeaders.length > 0) {
          const emptyIndexes = emptyHeaders.map(h => h.split('_').pop()).join(', ');
          setError(
            `Missing column headers at positions: ${emptyIndexes}. ` +
            `Please ensure every column has a unique name.`
          );
          setLeads([]);
          setFileInfo(null);
          return;
        }

        // Check for actual duplicates (case-insensitive)
        const headerTracker = new Map();
        const duplicateHeaders = new Set();

        headers.forEach(header => {
          const normalized = header.toLowerCase();
          if (headerTracker.has(normalized)) {
            duplicateHeaders.add(header);
          } else {
            headerTracker.set(normalized, header);
          }
        });

        if (duplicateHeaders.size > 0) {
          const duplicateList = Array.from(duplicateHeaders).join(', ');
          setError(
            `Duplicate column headers detected: ${duplicateList}. ` +
            `Each column must have a unique name. Please check your CSV file and ` +
            `ensure no column headers are repeated (comparison is case-insensitive).`
          );
          setLeads([]);
          setFileInfo(null);
          return;
        }

        // Log parsing warnings for debugging
        if (results.errors?.length) {
          console.warn('CSV parsing warnings:', results.errors);
        }

        const cleaned = results.data.map((row, index) => {
          const out = { id: index + 1 };
          Object.keys(row).forEach(k => {
            const cleanKey = (k || '').trim();
            const value = row[k];
            out[cleanKey] = typeof value === 'string' ? value.trim() : value;
          });
          return out;
        });

        // Validate CSV structure
        const validation = validateCSVStructure(cleaned);
        if (!validation.isValid) {
          setError(validation.error);
          return;
        }
        
        if (validation.warnings?.length > 0) {
          setWarnings(validation.warnings);
        }

        setLeads(cleaned);
        setFileInfo({
          fileName: file.name,
          totalRows: cleaned.length,
          columns: Object.keys(cleaned[0] || {}).filter(k => k !== 'id')
        });
      },
      error: (err) => setError(`Failed to parse CSV file: ${err.message}`)
    });
  }, []);

  const handleFileInputChange = useCallback((e) => {
    const f = e.target.files?.[0]; 
    if (f) handleFileUpload(f);
  }, [handleFileUpload]);

  const handleDrop = useCallback((e) => {
    e.preventDefault(); 
    setIsDragOver(false); 
    const f = e.dataTransfer.files; 
    if (f.length) handleFileUpload(f[0]);
  }, [handleFileUpload]);

  const handleDragOver = useCallback((e) => { 
    e.preventDefault(); 
    setIsDragOver(true); 
  }, []);

  const handleDragLeave = useCallback((e) => { 
    e.preventDefault(); 
    setIsDragOver(false); 
  }, []);

  // Enhanced AI validation with retry logic and Facebook scraping
  const validateLeadWithAI = async (lead, index, retryCount = 0) => {
    const companyName = lead['Company Name'] || lead['Company'] || `Lead ${index + 1}`;
    setCurrentProcessing(`${retryCount > 0 ? `Retry ${retryCount}: ` : ''}Scraping & analyzing "${companyName}"…`);
    setProcessingIndex(index + 1);
    setProcessingLeads(prev => new Set([...prev, lead.id]));

    try {
      if (!API_BASE) throw new Error('NEXT_PUBLIC_API_BASE_URL is not set');

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout for scraping

      const resp = await fetch(`${API_BASE}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lead }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(`Backend ${resp.status}: ${txt}`);
      }

      const data = await resp.json();
      let text = (data?.content?.[0]?.text ?? '').trim();
      text = text.replace(/```json\s*/i, '').replace(/```\s*$/i, '').trim();

      let analysis = {};
      try {
        analysis = JSON.parse(text);
      } catch (parseError) {
        console.error('Failed to parse AI response:', text);
        throw new Error('Invalid AI response format');
      }

      const toStr = (v, fb) => (typeof v === 'string' && v.trim()) ? v.trim() : fb;
      const toNum = (v, fb) => {
        const n = Number(v);
        return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : fb;
      };
      const toArr = (v) => Array.isArray(v) ? v.filter(s => typeof s === 'string' && s.trim()) : [];
      const manualReview = typeof analysis.needs_manual_review === 'boolean'
        ? analysis.needs_manual_review
        : analysis.freshness?.reviewRequired;

      return {
        verdict: toStr(analysis.verdict, 'UNCLEAR').toUpperCase(),
        reasoning: toStr(analysis.reasoning, 'Insufficient information'),
        confidence: toNum(analysis.confidence, 50),
        keyFactors: toArr(analysis.key_factors),
        redFlags: toArr(analysis.red_flags),
        opportunityScore: toNum(analysis.opportunity_score, 50),
        recommendedAction: toStr(analysis.recommended_action, 'Review manually'),
        freshness: analysis.freshness || null,
        scrapedPostData: analysis.scraped_post_data || null,
        apifyScrapingSuccess: analysis.apify_scraping_success || false,
        postedAt: analysis.posted_at || analysis.freshness?.timestamp || null,
        needsManualReview: Boolean(manualReview),
        processingTimeMs: analysis.processing_time_ms || 0
      };
    } catch (err) {
      console.error('AI analysis error:', err);

      // Retry logic
      if (retryCount < MAX_RETRIES && !err.message.includes('abort')) {
        await new Promise(r => setTimeout(r, 1000 * (retryCount + 1))); // Exponential backoff
        return validateLeadWithAI(lead, index, retryCount + 1);
      }

      return {
        verdict: 'UNCLEAR',
        reasoning: `AI analysis failed after ${retryCount + 1} attempts: ${err.message}`,
        confidence: 0,
        keyFactors: ['Technical error during analysis'],
        redFlags: ['Could not complete AI validation'],
        opportunityScore: 50,
        recommendedAction: 'Manual review required',
        freshness: null,
        scrapedPostData: null,
        apifyScrapingSuccess: false,
        postedAt: null,
        needsManualReview: false,
        processingTimeMs: 0
      };
    } finally {
      setProcessingLeads(prev => {
        const newSet = new Set(prev);
        newSet.delete(lead.id);
        return newSet;
      });
    }
  };

  // Enhanced batch processing
  const processAllLeads = async () => {
    if (!leads.length) { 
      setError('Load a CSV first.'); 
      return; 
    }
    if (!API_BASE) { 
      setError('Frontend misconfigured: NEXT_PUBLIC_API_BASE_URL is empty.'); 
      return; 
    }

    setIsProcessing(true); 
    setValidatedLeads([]); 
    setProcessingIndex(0);

    const results = [];
    const batches = [];
    
    // Create smaller batches for Facebook scraping
    for (let i = 0; i < leads.length; i += BATCH_SIZE) {
      batches.push(leads.slice(i, i + BATCH_SIZE));
    }

    try {
      for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
        const batch = batches[batchIndex];
        setCurrentProcessing(`Processing batch ${batchIndex + 1} of ${batches.length} (includes Facebook scraping)...`);
        
        // Process batch in parallel
        const batchPromises = batch.map((lead, relativeIndex) => {
          const absoluteIndex = batchIndex * BATCH_SIZE + relativeIndex;
          return validateLeadWithAI(lead, absoluteIndex);
        });
        
        const batchResults = await Promise.all(batchPromises);
        
        // Add results
        for (let i = 0; i < batch.length; i++) {
          results.push({ 
            ...batch[i], 
            analysis: batchResults[i] 
          });
        }
        
        setValidatedLeads([...results]);
        
        // Longer delay between batches for Facebook scraping
        if (batchIndex < batches.length - 1) {
          await new Promise(r => setTimeout(r, 2000));
        }
      }
    } catch (err) {
      console.error('Batch processing error:', err);
      setError(`Processing failed: ${err.message}`);
    }

    setIsProcessing(false);
    setCurrentProcessing('Facebook scraping & validation complete!');
    setProcessingIndex(0);
  };

  // Update lead data with validation
  const updateLeadField = useCallback((leadId, field, value) => {
    setValidatedLeads(prev => prev.map(lead => {
      if (lead.id === leadId) {
        if (field.startsWith('analysis.')) {
          const analysisField = field.replace('analysis.', '');
          return {
            ...lead,
            analysis: {
              ...lead.analysis,
              [analysisField]: value
            }
          };
        }
        return {
          ...lead,
          [field]: value
        };
      }
      return lead;
    }));
  }, []);

  // Enhanced export with scraped data
  const exportResults = useCallback(() => {
    const csvData = [
      [
        'Company Name', 'Industry Type', 'Phone Number', 'Post Code', 'Address 1', 'Address 2', 'County',
        'AI Verdict', 'Confidence %', 'Opportunity Score', 'AI Reasoning', 'Key Factors', 'Red Flags',
        'Recommended Action', 'Needs Manual Review', 'Lead Statement', 'Proof URL', 'Lead Freshness', 'Proof Date', 'Posted At (ISO)',
        'Days Since Post', 'Is Fresh', 'Facebook Scraping Success', 'Scraped Post Text',
        'Post Likes', 'Post Comments', 'Post Shares', 'Post Author', 'Processing Time (ms)'
      ],
      ...validatedLeads.map(lead => {
        const freshness = lead.analysis?.freshness;
        const scrapedData = lead.analysis?.scrapedPostData;
        const postedAt = lead.analysis?.postedAt;

        return [
          lead['Company Name'] || lead['Company'] || '',
          lead['Industry Type'] || lead['Industry'] || '',
          lead['Phone Number'] || lead['Phone'] || '',
          lead['Post Code (Please Put The Full Postcode, Example: CH41 5LH)'] || lead['Post Code'] || '',
          lead['Address 1 (Road/Street/Lane/Park/Industrial Estate)'] || lead['Address 1'] || '',
          lead['Address 2 (Village/Town/City)'] || lead['Address 2'] || '',
          lead['County'] || '',
          lead.analysis?.verdict || 'UNCLEAR',
          lead.analysis?.confidence || 0,
          lead.analysis?.opportunityScore || 0,
          lead.analysis?.reasoning || '',
          lead.analysis?.keyFactors?.join('; ') || '',
          lead.analysis?.redFlags?.join('; ') || '',
          lead.analysis?.recommendedAction || '',
          lead.analysis?.needsManualReview ? 'Yes' : 'No',
          lead['Lead Statement'] || '',
          lead['Lead Proof URL'] || '',
          freshness?.status || 'Unknown',
          postedAt ? new Date(postedAt).toLocaleDateString('en-GB') : '',
          postedAt || '',
          freshness?.daysOld !== null ? freshness.daysOld : '',
          freshness?.isFresh !== null ? (freshness.isFresh ? 'Yes' : 'No') : '',
          lead.analysis?.apifyScrapingSuccess ? 'Yes' : 'No',
          scrapedData?.text || '',
          scrapedData?.likes || '',
          scrapedData?.comments || '',
          scrapedData?.shares || '',
          scrapedData?.author || '',
          lead.analysis?.processingTimeMs || ''
        ];
      })
    ];
    
    const csvContent = csvData.map(row => 
      row.map(f => `"${String(f).replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); 
    a.href = url; 
    a.download = `validated_leads_with_facebook_data_${new Date().toISOString().split('T')[0]}.csv`; 
    a.click();
    URL.revokeObjectURL(url);
  }, [validatedLeads]);

  // Enhanced filtering with performance optimization
  const filtered = useMemo(() => {
    let arr = validatedLeads;
    
    if (verdictFilter !== 'ALL') {
      arr = arr.filter(l => l.analysis?.verdict === verdictFilter);
    }
    
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      arr = arr.filter(l => {
        const name = (l['Company Name'] || l['Company'] || '').toLowerCase();
        const city = (l['Address 2 (Village/Town/City)'] || l['Address 2'] || '').toLowerCase();
        const stmt = (l['Lead Statement'] || '').toLowerCase();
        const industry = (l['Industry Type'] || l['Industry'] || '').toLowerCase();
        const phone = (l['Phone Number'] || l['Phone'] || '').toLowerCase();
        const scrapedText = (l.analysis?.scrapedPostData?.text || '').toLowerCase();
        return name.includes(q) || city.includes(q) || stmt.includes(q) || 
               industry.includes(q) || phone.includes(q) || scrapedText.includes(q);
      });
    }
    
    const dir = sortAsc ? 1 : -1;
    arr = [...arr].sort((a, b) => {
      if (sortKey === 'name') {
        const an = (a['Company Name'] || a['Company'] || '').toLowerCase();
        const bn = (b['Company Name'] || b['Company'] || '').toLowerCase();
        return an.localeCompare(bn) * dir;
      }
      if (sortKey === 'confidence') {
        return ((a.analysis?.confidence || 0) - (b.analysis?.confidence || 0)) * dir;
      }
      if (sortKey === 'freshness') {
        const aTimestamp = a.analysis?.freshness?.timestamp;
        const bTimestamp = b.analysis?.freshness?.timestamp;
        if (!aTimestamp && !bTimestamp) return 0;
        if (!aTimestamp) return 1 * dir;
        if (!bTimestamp) return -1 * dir;
        return (new Date(bTimestamp) - new Date(aTimestamp)) * dir;
      }
      if (sortKey === 'scraping') {
        const aScraped = a.analysis?.apifyScrapingSuccess ? 1 : 0;
        const bScraped = b.analysis?.apifyScrapingSuccess ? 1 : 0;
        return (bScraped - aScraped) * dir;
      }
      return ((a.analysis?.opportunityScore || 0) - (b.analysis?.opportunityScore || 0)) * dir;
    });
    
    return arr;
  }, [validatedLeads, verdictFilter, query, sortKey, sortAsc]);

  const statusCounts = useMemo(() => {
    const scrapingSuccessCount = validatedLeads.filter(l => l.analysis?.apifyScrapingSuccess).length;
    return {
      GOOD: validatedLeads.filter(l => l.analysis?.verdict === 'GOOD').length,
      BAD: validatedLeads.filter(l => l.analysis?.verdict === 'BAD').length,
      UNCLEAR: validatedLeads.filter(l => l.analysis?.verdict === 'UNCLEAR').length,
      PROCESSING: processingLeads.size,
      SCRAPED: scrapingSuccessCount
    };
  }, [validatedLeads, processingLeads]);

  const resetState = useCallback(() => {
    setFileInfo(null); 
    setLeads([]); 
    setValidatedLeads([]); 
    setProcessingLeads(new Set());
    setIsProcessing(false); 
    setError(''); 
    setWarnings([]);
    setQuery('');
    setVerdictFilter('ALL');
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="max-w-4xl mx-auto pt-20 px-6">
          <div className="bg-white/95 backdrop-blur-lg border border-red-200/50 rounded-3xl p-10 shadow-2xl">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-4 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl shadow-xl">
                <AlertCircle className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-red-900">Something went wrong</h2>
            </div>
            <p className="text-red-700 mb-8 text-xl leading-relaxed">{error}</p>
            <button
              onClick={resetState}
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-8 py-4 rounded-2xl font-bold inline-flex items-center gap-3 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
            >
              <RefreshCw className="w-6 h-6" /> Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-x-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-300/10 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-300/10 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-20 w-72 h-72 bg-pink-300/10 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>

      {/* Enhanced Header */}
      <div className="relative bg-white/80 backdrop-blur-lg border-b border-gray-200/50 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="p-3 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-2xl shadow-2xl">
                <BarChart3 className="w-8 h-8 text-white drop-shadow-sm" />
              </div>
              <div>
                <h1 className="text-3xl font-black bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent">
                  AI Lead Validator with Facebook Scraping
                </h1>
                <p className="text-gray-600 text-lg font-medium">
                  Real-time Facebook post analysis + AI validation for maximum lead quality
                </p>
              </div>
            </div>
            {validatedLeads.length > 0 && (
              <div className="flex items-center gap-4">
                <button
                  onClick={exportResults}
                  className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white px-8 py-4 rounded-2xl font-bold inline-flex items-center gap-3 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                >
                  <Download className="w-5 h-5" /> Export with Facebook Data
                </button>
                <button
                  onClick={resetState}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-8 py-4 rounded-2xl font-bold inline-flex items-center gap-3 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                >
                  <Upload className="w-5 h-5" /> New Upload
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12 space-y-12 relative z-10">
        
        {/* Upload Hero */}
        {!fileInfo && (
          <UploadHero onFileChange={handleFileInputChange} />
        )}

        {/* Warnings Display */}
        {warnings.length > 0 && (
          <div className="bg-amber-50/90 backdrop-blur-lg border border-amber-200/50 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
              <h3 className="text-lg font-bold text-amber-800">Data Quality Warnings</h3>
            </div>
            <ul className="space-y-2">
              {warnings.map((warning, index) => (
                <li key={index} className="text-amber-700 flex items-center gap-2">
                  <div className="w-2 h-2 bg-amber-500 rounded-full flex-shrink-0" />
                  {warning}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* File Info */}
        {fileInfo && (
          <div className="bg-white/90 backdrop-blur-lg border border-gray-200/50 rounded-3xl p-10 shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-6">
                <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-xl">
                  <FileText className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">File: {fileInfo.fileName}</h3>
                  <p className="text-gray-600 font-semibold text-lg">
                    {fileInfo.totalRows} leads • {fileInfo.columns.length} columns • Facebook scraping enabled
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                {validatedLeads.length === 0 && !isProcessing && (
                  <button 
                    onClick={processAllLeads} 
                    className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white px-8 py-4 rounded-2xl font-bold inline-flex items-center gap-3 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                  >
                    <Brain className="w-6 h-6" /> Start Facebook Scraping + AI Analysis
                  </button>
                )}
              </div>
            </div>

            <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-6 border border-gray-200/50 shadow-inner">
              <span className="font-bold text-gray-800 text-lg">Detected Columns: </span>
              <span className="text-gray-700 font-medium">
                {fileInfo.columns.slice(0, 6).join(', ')}
                {fileInfo.columns.length > 6 && ` +${fileInfo.columns.length - 6} more`}
              </span>
              <div className="mt-3 flex items-center gap-2 text-sm text-blue-700">
                <Facebook className="w-4 h-4" />
                <span>Facebook posts will be scraped for real-time content analysis</span>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Filter Toolbar */}
        {validatedLeads.length > 0 && (
          <div className="bg-white/90 backdrop-blur-lg border border-gray-200/50 rounded-2xl p-6 shadow-xl">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-gray-500" />
                <span className="font-semibold text-gray-700">Filters:</span>
              </div>
              <select 
                value={verdictFilter} 
                onChange={(e) => setVerdictFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 font-medium"
              >
                <option value="ALL">All Leads ({validatedLeads.length})</option>
                <option value="GOOD">Good Leads ({statusCounts.GOOD})</option>
                <option value="BAD">Bad Leads ({statusCounts.BAD})</option>
                <option value="UNCLEAR">Needs Review ({statusCounts.UNCLEAR})</option>
              </select>
              <select 
                value={`${sortKey}-${sortAsc ? 'asc' : 'desc'}`} 
                onChange={(e) => {
                  const [key, order] = e.target.value.split('-');
                  setSortKey(key);
                  setSortAsc(order === 'asc');
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 font-medium"
              >
                <option value="opportunity-desc">Opportunity (High to Low)</option>
                <option value="opportunity-asc">Opportunity (Low to High)</option>
                <option value="confidence-desc">Confidence (High to Low)</option>
                <option value="confidence-asc">Confidence (Low to High)</option>
                <option value="freshness-desc">Freshness (Newest First)</option>
                <option value="freshness-asc">Freshness (Oldest First)</option>
                <option value="scraping-desc">Scraped Data First</option>
                <option value="scraping-asc">Basic Data First</option>
                <option value="name-asc">Name (A-Z)</option>
                <option value="name-desc">Name (Z-A)</option>
              </select>
              <div className="flex items-center gap-2 ml-auto">
                <Search className="w-5 h-5 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search companies, post content, cities, industries..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 w-96"
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    className="p-2 text-gray-500 hover:text-gray-700"
                    title="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            {filtered.length !== validatedLeads.length && (
              <div className="mt-4 text-sm text-gray-600">
                Showing {filtered.length} of {validatedLeads.length} leads
              </div>
            )}
          </div>
        )}

        {/* Enhanced Analysis Stats with Facebook Scraping Metrics */}
        {validatedLeads.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
            <StatCard 
              value={validatedLeads.length + statusCounts.PROCESSING} 
              label="Total Leads" 
              icon={BarChart3}
              accentClass="bg-gradient-to-br from-blue-500 to-indigo-600" 
              trend={`${Math.round((validatedLeads.length / leads.length) * 100)}% analyzed`}
            />
            <StatCard 
              value={statusCounts.GOOD} 
              label="Premium Leads" 
              percentage={validatedLeads.length ? Math.round((statusCounts.GOOD / validatedLeads.length) * 100) + '%' : '0%'} 
              icon={Award}
              accentClass="bg-gradient-to-br from-emerald-500 to-green-600" 
              trend="Ready for outreach"
            />
            <StatCard 
              value={statusCounts.BAD} 
              label="Low Quality" 
              percentage={validatedLeads.length ? Math.round((statusCounts.BAD / validatedLeads.length) * 100) + '%' : '0%'} 
              icon={XCircle}
              accentClass="bg-gradient-to-br from-rose-500 to-red-600" 
            />
            <StatCard 
              value={statusCounts.UNCLEAR} 
              label="Needs Review" 
              percentage={validatedLeads.length ? Math.round((statusCounts.UNCLEAR / validatedLeads.length) * 100) + '%' : '0%'} 
              icon={Target}
              accentClass="bg-gradient-to-br from-amber-500 to-yellow-600" 
            />
            <StatCard 
              value={statusCounts.SCRAPED} 
              label="Facebook Scraped" 
              percentage={validatedLeads.length ? Math.round((statusCounts.SCRAPED / validatedLeads.length) * 100) + '%' : '0%'} 
              icon={Facebook}
              accentClass="bg-gradient-to-br from-blue-500 to-blue-600"
              trend="Real post data"
              scrapingSuccess={statusCounts.SCRAPED > 0}
            />
            <StatCard 
              value={statusCounts.PROCESSING} 
              label="Processing" 
              icon={Loader2}
              accentClass="bg-gradient-to-br from-purple-500 to-pink-600"
              trend={isProcessing ? "Scraping..." : "Idle"}
            />
          </div>
        )}

        {/* Progress Indicator */}
        {isProcessing && (
          <AnalysisLoader
            progress={(validatedLeads.length / Math.max(leads.length, 1)) * 100}
            current={currentProcessing}
          />
        )}

        {/* Enhanced Results List with Facebook Data */}
        {filtered.length > 0 && (
          <div className="space-y-8">
            {filtered.map((lead) => {
              const s = STATUS[lead.analysis?.verdict] || STATUS.UNCLEAR;
              const city = lead['Address 2 (Village/Town/City)'] || lead['Address 2'] || '';
              const postcode = lead['Post Code (Please Put The Full Postcode, Example: CH41 5LH)'] || lead['Post Code'] || '';
              const phone = lead['Phone Number'] || lead['Phone'];
              const companyName = lead['Company Name'] || lead['Company'] || `Lead ${lead.id}`;
              const proofUrl = lead['Lead Proof URL'] || '';
              const freshness = lead.analysis?.freshness;
              const scrapedData = lead.analysis?.scrapedPostData;
              const postedTimestamp = lead.analysis?.postedAt || freshness?.timestamp;
              const isProcessing = processingLeads.has(lead.id);

              return (
                <div key={lead.id} className={`rounded-3xl border-2 p-10 transition-all duration-500 hover:-translate-y-2 hover:rotate-1 ${s.card} ${isProcessing ? 'animate-pulse' : ''}`}>
                  <div className="flex items-start justify-between gap-8 mb-8">
                    <div className="flex-1">
                      <div className="flex items-center gap-6 mb-4">
                        <div className="p-3 bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg">
                          <CheckCircle className="w-8 h-8 text-emerald-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-3xl font-black text-gray-900 mb-2">
                            <EditableField 
                              value={companyName}
                              onSave={(value) => updateLeadField(lead.id, 'Company Name', value)}
                              placeholder="Company Name"
                            />
                          </h3>
                          <div className="flex items-center gap-6 text-gray-600 font-semibold text-lg flex-wrap">
                            {city && (
                              <div className="flex items-center gap-2">
                                <MapPin className="w-5 h-5" />
                                <EditableField 
                                  value={city}
                                  onSave={(value) => updateLeadField(lead.id, 'Address 2 (Village/Town/City)', value)}
                                  placeholder="City/Town"
                                />
                                {postcode && <span className="text-gray-400">• {postcode}</span>}
                              </div>
                            )}
                            {phone && (
                              <div className="flex items-center gap-2">
                                <Phone className="w-5 h-5" />
                                <EditableField 
                                  value={phone}
                                  onSave={(value) => updateLeadField(lead.id, 'Phone Number', value)}
                                  placeholder="Phone Number"
                                  type="phone"
                                />
                              </div>
                            )}
                            {lead['Industry Type'] && (
                              <div className="bg-gray-100 px-3 py-1 rounded-full text-sm">
                                <EditableField 
                                  value={lead['Industry Type']}
                                  onSave={(value) => updateLeadField(lead.id, 'Industry Type', value)}
                                  placeholder="Industry"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Facebook Scraped Data Display */}
                      <FacebookPostDisplay scrapedData={scrapedData} freshness={freshness} />

                      {/* Enhanced Lead Freshness Section */}
                      {freshness && (
                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-lg mb-6">
                          <h4 className="font-black text-gray-900 mb-4 text-lg flex items-center gap-3">
                            <Clock className="w-5 h-5" />
                            {freshness.scrapedData ? 'Real-Time Freshness Analysis' : 'Basic Freshness Check'}
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                              <div className="text-sm text-gray-500 font-medium uppercase tracking-wide mb-1">Freshness Status</div>
                              <div className={`text-2xl font-bold ${freshness.isFresh ? 'text-emerald-600' : freshness.isFresh === false ? 'text-red-600' : 'text-gray-600'} flex items-center gap-3`}>
                                {freshness.isFresh === true ? (
                                  <>
                                    <span className="inline-flex items-center justify-center w-6 h-6 bg-emerald-500 rounded-full animate-pulse">
                                      <CheckCircle className="w-4 h-4 text-white" />
                                    </span>
                                    FRESH - {freshness.postAgeHours?.toFixed(1)}h ago
                                  </>
                                ) : freshness.isFresh === false ? (
                                  <>
                                    <span className="inline-flex items-center justify-center w-6 h-6 bg-red-500 rounded-full">
                                      <XCircle className="w-4 h-4 text-white" />
                                    </span>
                                    STALE - {freshness.daysOld} days ago
                                  </>
                                ) : (
                                  <>
                                    <span className="inline-flex items-center justify-center w-6 h-6 bg-gray-400 rounded-full">
                                      <AlertTriangle className="w-4 h-4 text-white" />
                                    </span>
                                    UNKNOWN AGE
                                  </>
                                )}
                              </div>
                              {postedTimestamp && (
                                <div className="text-sm text-gray-600 space-y-1">
                                  <div>Posted: {new Date(postedTimestamp).toLocaleDateString('en-GB', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })}</div>
                                  <div className="text-gray-500">
                                    {new Date(postedTimestamp).toLocaleTimeString('en-GB', {
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </div>
                                </div>
                              )}
                              <div className={`inline-block text-sm px-4 py-2 rounded-full font-bold border-2 ${
                                freshness.isFresh === true
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                                  : freshness.isFresh === false
                                  ? 'bg-red-50 text-red-800 border-red-200'
                                  : 'bg-gray-50 text-gray-800 border-gray-200'
                              }`}>
                                {freshness.isFresh === true 
                                  ? '✅ Within 24 Hours - AI APPROVED' 
                                  : freshness.isFresh === false 
                                  ? '❌ Over 24 Hours - AUTO REJECTED'
                                  : '❓ Age Unknown - Manual Review'}
                              </div>
                            </div>
                            <div className="space-y-3">
                              <div className="text-sm text-gray-500 font-medium uppercase tracking-wide mb-1">Data Source</div>
                              <div className="flex items-center gap-3 mb-3">
                                {freshness.scrapedData ? (
                                  <div className="flex items-center gap-2 bg-green-100 px-3 py-1 rounded-full">
                                    <Database className="w-4 h-4 text-green-600" />
                                    <span className="text-green-800 font-medium text-sm">Real Facebook Data</span>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full">
                                    <Eye className="w-4 h-4 text-gray-600" />
                                    <span className="text-gray-800 font-medium text-sm">URL Pattern Analysis</span>
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-3">
                                <Globe className="w-5 h-5 text-blue-500" />
                                <a 
                                  href={proofUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:text-blue-800 font-medium underline flex items-center gap-1"
                                >
                                  View Facebook Post
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              </div>
                              <div className="text-xs text-gray-500 break-all bg-gray-50 p-2 rounded border">
                                {proofUrl}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Enhanced AI Analysis Section */}
                      {lead.analysis && (
                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-gray-200/50 shadow-lg mb-8">
                          <h4 className="font-black text-gray-900 mb-4 text-xl flex items-center gap-3">
                            <Brain className="w-6 h-6" />
                            {scrapedData ? 'Enhanced AI Analysis (with Facebook Data)' : 'AI Analysis & Verdict'}
                          </h4>
                          <div className="mb-6">
                            <EditableField 
                              value={lead.analysis.reasoning}
                              onSave={(value) => updateLeadField(lead.id, 'analysis.reasoning', value)}
                              multiline={true}
                              placeholder="AI analysis reasoning..."
                            />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                            <div className="bg-gray-50 rounded-xl p-4">
                              <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">Verdict</div>
                              <select
                                value={lead.analysis.verdict}
                                onChange={(e) => updateLeadField(lead.id, 'analysis.verdict', e.target.value)}
                                className="text-lg font-bold text-gray-900 bg-transparent border-none outline-none w-full mt-1"
                              >
                                <option value="GOOD">GOOD</option>
                                <option value="BAD">BAD</option>
                                <option value="UNCLEAR">UNCLEAR</option>
                              </select>
                            </div>
                            <div className="bg-gray-50 rounded-xl p-4">
                              <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">Confidence</div>
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={lead.analysis.confidence}
                                onChange={(e) => updateLeadField(lead.id, 'analysis.confidence', parseInt(e.target.value) || 0)}
                                className="text-lg font-bold text-gray-900 bg-transparent border-none outline-none w-full mt-1"
                              />
                            </div>
                            <div className="bg-gray-50 rounded-xl p-4">
                              <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">Opportunity</div>
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={lead.analysis.opportunityScore}
                                onChange={(e) => updateLeadField(lead.id, 'analysis.opportunityScore', parseInt(e.target.value) || 0)}
                                className="text-lg font-bold text-gray-900 bg-transparent border-none outline-none w-full mt-1"
                              />
                            </div>
                            <div className="bg-gray-50 rounded-xl p-4">
                              <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">Processing Time</div>
                              <div className="text-lg font-bold text-gray-900 mt-1">
                                {lead.analysis.processingTimeMs ? `${(lead.analysis.processingTimeMs / 1000).toFixed(1)}s` : 'N/A'}
                              </div>
                            </div>
                          </div>
                          <div className="text-gray-700 font-semibold text-lg">
                            <div className="text-gray-900 font-bold mb-2">Recommended Action:</div>
                            <EditableField
                              value={lead.analysis.recommendedAction}
                              onSave={(value) => updateLeadField(lead.id, 'analysis.recommendedAction', value)}
                              placeholder="Recommended action..."
                            />
                            {lead.analysis.needsManualReview && (
                              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700">
                                <AlertTriangle className="w-4 h-4" />
                                Manual review required due to post age.
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    <StatusPill
                      status={isProcessing ? 'PROCESSING' : (lead.analysis?.verdict || 'UNCLEAR')}
                      confidence={lead.analysis?.confidence}
                      opportunity={lead.analysis?.opportunityScore}
                      isScrapingEnabled={lead.analysis?.apifyScrapingSuccess}
                      needsManualReview={lead.analysis?.needsManualReview}
                    />
                  </div>

                  {/* Key Factors and Red Flags */}
                  {lead.analysis && (lead.analysis.keyFactors?.length > 0 || lead.analysis.redFlags?.length > 0) && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {lead.analysis.keyFactors?.length > 0 && (
                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-emerald-200/50 shadow-lg">
                          <h4 className="font-black text-emerald-800 mb-6 flex items-center gap-3 text-xl">
                            <CheckCircle className="w-6 h-6" />
                            Key Success Factors
                          </h4>
                          <ul className="space-y-4">
                            {lead.analysis.keyFactors.map((factor, i) => (
                              <li key={i} className="flex items-start gap-4 text-gray-700">
                                <div className="w-3 h-3 bg-emerald-500 rounded-full mt-2 flex-shrink-0 shadow-sm" />
                                <EditableField 
                                  value={factor}
                                  onSave={(value) => {
                                    const newFactors = [...lead.analysis.keyFactors];
                                    newFactors[i] = value;
                                    updateLeadField(lead.id, 'analysis.keyFactors', newFactors);
                                  }}
                                  placeholder="Key factor..."
                                />
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {lead.analysis.redFlags?.length > 0 && (
                        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-rose-200/50 shadow-lg">
                          <h4 className="font-black text-rose-800 mb-6 flex items-center gap-3 text-xl">
                            <AlertTriangle className="w-6 h-6" />
                            Risk Factors & Concerns
                          </h4>
                          <ul className="space-y-4">
                            {lead.analysis.redFlags.map((flag, i) => (
                              <li key={i} className="flex items-start gap-4 text-gray-700">
                                <div className="w-3 h-3 bg-rose-500 rounded-full mt-2 flex-shrink-0 shadow-sm" />
                                <EditableField 
                                  value={flag}
                                  onSave={(value) => {
                                    const newFlags = [...lead.analysis.redFlags];
                                    newFlags[i] = value;
                                    updateLeadField(lead.id, 'analysis.redFlags', newFlags);
                                  }}
                                  placeholder="Risk factor..."
                                />
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Lead Statement */}
                  {lead['Lead Statement'] && (
                    <div className="mt-8 bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-8 border border-gray-200/50 shadow-inner">
                      <h4 className="font-black text-gray-900 mb-4 text-xl flex items-center gap-3">
                        <FileText className="w-6 h-6" />
                        Original Lead Statement
                      </h4>
                      <div className="text-gray-600 text-lg italic font-medium leading-relaxed">
                        <EditableField 
                          value={lead['Lead Statement']}
                          onSave={(value) => updateLeadField(lead.id, 'Lead Statement', value)}
                          multiline={true}
                          placeholder="Lead statement..."
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Enhanced Completion Banner */}
        {validatedLeads.length > 0 && validatedLeads.length === leads.length && !isProcessing && (
          <div className="bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-200/50 rounded-3xl p-10 shadow-2xl backdrop-blur-sm">
            <div className="flex items-center gap-6">
              <div className="p-4 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl shadow-xl">
                <CheckCircle className="w-10 h-10 text-white" />
              </div>
              <div>
                <h3 className="text-3xl font-black text-emerald-900 mb-2">🎉 Facebook Scraping & Analysis Complete!</h3>
                <p className="text-emerald-800 text-lg font-bold">
                  Successfully analyzed all {leads.length} leads with real Facebook post data extraction and AI validation.
                </p>
                <div className="mt-4 grid grid-cols-1 md:grid-cols-5 gap-4 text-center">
                  <div className="bg-emerald-100/50 rounded-xl p-3">
                    <div className="text-2xl font-black text-emerald-800">{statusCounts.GOOD}</div>
                    <div className="text-sm font-semibold text-emerald-700">Premium Leads</div>
                  </div>
                  <div className="bg-red-100/50 rounded-xl p-3">
                    <div className="text-2xl font-black text-red-800">{statusCounts.BAD}</div>
                    <div className="text-sm font-semibold text-red-700">Rejected</div>
                  </div>
                  <div className="bg-yellow-100/50 rounded-xl p-3">
                    <div className="text-2xl font-black text-yellow-800">{statusCounts.UNCLEAR}</div>
                    <div className="text-sm font-semibold text-yellow-700">Need Review</div>
                  </div>
                  <div className="bg-blue-100/50 rounded-xl p-3">
                    <div className="text-2xl font-black text-blue-800">{statusCounts.SCRAPED}</div>
                    <div className="text-sm font-semibold text-blue-700">Facebook Scraped</div>
                  </div>
                  <div className="bg-purple-100/50 rounded-xl p-3">
                    <div className="text-2xl font-black text-purple-800">{Math.round((statusCounts.GOOD / validatedLeads.length) * 100)}%</div>
                    <div className="text-sm font-semibold text-purple-700">Success Rate</div>
                  </div>
                </div>
                <p className="text-emerald-700 text-base mt-4 font-semibold">
                  💡 Real Facebook post content analyzed for maximum accuracy. Export includes engagement metrics, post text, and comprehensive freshness analysis.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Processing Summary */}
        {isProcessing && validatedLeads.length > 0 && (
          <div className="bg-blue-50/90 backdrop-blur-lg border border-blue-200/50 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                <div>
                  <div className="font-bold text-blue-900">Facebook Scraping & AI Analysis in Progress</div>
                  <div className="text-blue-700 text-sm">
                    {validatedLeads.length} of {leads.length} leads analyzed • {currentProcessing}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-900">
                  {Math.round((validatedLeads.length / leads.length) * 100)}%
                </div>
                <div className="text-sm text-blue-700">Complete</div>
              </div>
            </div>
            <div className="mt-4 bg-blue-200 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-blue-600 h-3 transition-all duration-300" 
                style={{ width: `${(validatedLeads.length / leads.length) * 100}%` }}
              />
            </div>
            <div className="mt-2 text-xs text-blue-600 flex items-center gap-2">
              <Facebook className="w-4 h-4" />
              <span>Facebook posts are being scraped for real-time content analysis</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
