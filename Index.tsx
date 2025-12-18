import { useState } from 'react';
import { EngineSelector } from '@/components/EngineSelector';
import { PartsChecklist } from '@/components/PartsChecklist';
import { AssemblyStatus } from '@/components/AssemblyStatus';
import { EngineConfigPanel } from '@/components/EngineConfigPanel';
import { AssemblyHistory } from '@/components/AssemblyHistory';
import { AnalysisDashboard } from '@/components/AnalysisDashboard';
import { Button } from '@/components/ui/button';
import { useAssemblyTracker } from '@/hooks/useAssemblyTracker';
import { exportToExcel } from '@/utils/excelExport';
import { Download, Save, RotateCcw, Wrench, Settings, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

const Index = () => {
  const [showConfig, setShowConfig] = useState(false);
  
  const {
    engines,
    updateEngines,
    selectedEngine,
    selectEngine,
    checkedParts,
    togglePart,
    getParts,
    getMissingParts,
    isComplete,
    records,
    saveRecord,
    resetChecklist,
    resetToDefaults,
    clearHistory,
  } = useAssemblyTracker();

  const handleSaveRecord = () => {
    saveRecord();
    toast.success('Assembly record saved!', {
      description: `${selectedEngine} assembly has been recorded.`,
    });
  };

  const handleExport = () => {
    if (records.length === 0) {
      toast.error('No records to export', {
        description: 'Complete at least one assembly to export.',
      });
      return;
    }
    exportToExcel(records);
    toast.success('Excel file downloaded!', {
      description: `${records.length} record(s) exported.`,
    });
  };

  const handleReset = () => {
    resetChecklist();
    toast.info('Checklist reset');
  };

  const handleResetToDefaults = () => {
    resetToDefaults();
    toast.success('Engines reset to defaults');
  };

  const handleClearHistory = () => {
    clearHistory();
    toast.info('History cleared');
  };

  const parts = getParts();
  const missingParts = getMissingParts();
  const complete = isComplete();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card border-b border-border px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/20">
              <Wrench className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Scan Master</h1>
              <p className="text-xs text-muted-foreground">Engine Assembly Tracker</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleResetToDefaults}
              title="Reset to Defaults"
            >
              <RefreshCw className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowConfig(true)}
              title="Configure Engines"
            >
              <Settings className="h-5 w-5" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
              {records.length > 0 && (
                <span className="bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded-full">
                  {records.length}
                </span>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-lg mx-auto px-4 py-6 space-y-6 pb-24">
        {/* Engine Selection */}
        <EngineSelector 
          engines={engines}
          selectedEngine={selectedEngine} 
          onSelect={selectEngine} 
        />

        {/* Parts Checklist */}
        {selectedEngine && parts.length > 0 && (
          <>
            <PartsChecklist
              parts={parts}
              checkedParts={checkedParts}
              onToggle={togglePart}
            />

            {/* Assembly Status */}
            <AssemblyStatus
              isComplete={complete}
              missingParts={missingParts}
              engineType={selectedEngine}
            />

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={handleReset}
                className="gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
              <Button
                variant={complete ? 'success' : 'warning'}
                onClick={handleSaveRecord}
                className="gap-2"
              >
                <Save className="h-4 w-4" />
                Save Record
              </Button>
            </div>

            {/* Progress Indicator */}
            <div className="pt-4">
              <div className="flex justify-between text-sm text-muted-foreground mb-2">
                <span>Progress</span>
                <span className="font-mono">
                  {checkedParts.size}/{parts.length} parts
                </span>
              </div>
              <div className="h-3 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300 rounded-full"
                  style={{
                    width: `${(checkedParts.size / parts.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          </>
        )}

        {/* Empty State */}
        {!selectedEngine && engines.length > 0 && (
          <div className="text-center py-12 text-muted-foreground animate-slide-up">
            <Wrench className="h-16 w-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg">Select an engine type to begin</p>
          </div>
        )}

        {engines.length === 0 && (
          <div className="text-center py-12 text-muted-foreground animate-slide-up">
            <Settings className="h-16 w-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg mb-4">No engines configured</p>
            <Button onClick={() => setShowConfig(true)} className="gap-2">
              <Settings className="h-4 w-4" />
              Configure Engines
            </Button>
          </div>
        )}

        {/* Assembly History */}
        <AssemblyHistory 
          records={records} 
          onClearHistory={handleClearHistory}
        />

        {/* Analysis Dashboard */}
        <AnalysisDashboard 
          records={records} 
          engines={engines}
        />
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-card border-t border-border px-4 py-3">
        <div className="max-w-lg mx-auto flex justify-between items-center text-sm text-muted-foreground">
          <span>
            Records: <span className="font-mono text-foreground">{records.length}</span>
          </span>
          <span>
            Engines: <span className="font-mono text-foreground">{engines.length}</span>
          </span>
          {selectedEngine && (
            <span className="font-medium text-primary">{selectedEngine}</span>
          )}
        </div>
      </footer>

      {/* Config Panel */}
      {showConfig && (
        <EngineConfigPanel
          engines={engines}
          onSave={updateEngines}
          onClose={() => setShowConfig(false)}
        />
      )}
    </div>
  );
};

export default Index;
