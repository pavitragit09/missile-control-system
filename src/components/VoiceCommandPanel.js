import React, { useState, useEffect, useRef } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

const VoiceCommandPanel = ({ selectedMissile, missileData, onCommand, commandHistory, isAnomalyDetected }) => {
  const [isListening, setIsListening] = useState(false);
  const [manualCommand, setManualCommand] = useState('');
  const [finalCommand, setFinalCommand] = useState('');
  const timeoutRef = useRef(null);

  // Voice commands configuration
  const commands = [
    {
      command: 'set target coordinates *',
      callback: (coordinates) => {
        setFinalCommand(`Set target coordinates ${coordinates}`);
      }
    },
    {
      command: 'launch sequence initiated for *',
      callback: (missile) => {
        setFinalCommand(`Launch sequence initiated for ${missile}`);
      }
    },
    {
      command: 'abort mission return to base',
      callback: () => {
        setFinalCommand('Abort mission return to base');
      }
    },
    {
      command: 'attack same location anomaly trigger',
      callback: () => {
        setFinalCommand('Attack same location (anomaly trigger)');
      }
    },
    {
      command: 'system diagnostic check',
      callback: () => {
        setFinalCommand('System diagnostic check');
      }
    },
    {
      command: 'switch to *',
      callback: (missile) => {
        setFinalCommand(`Switch to ${missile}`);
      }
    }
  ];

  const { transcript, browserSupportsSpeechRecognition, resetTranscript } = useSpeechRecognition({ commands });

  // Wait for silence before finalizing command
  useEffect(() => {
    if (transcript && isListening) {
      // Clear previous timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      // Set new timeout for 2 seconds of silence
      timeoutRef.current = setTimeout(() => {
        if (transcript.trim().length > 3) {
          setFinalCommand(transcript.trim());
        }
      }, 2000); // Wait 2 seconds of silence
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [transcript, isListening]);

  useEffect(() => {
    if (!browserSupportsSpeechRecognition) {
      console.warn('Browser does not support speech recognition');
    }
  }, [browserSupportsSpeechRecognition]);

  const startListening = () => {
    setIsListening(true);
    setFinalCommand('');
    resetTranscript();
    SpeechRecognition.startListening({ continuous: true, language: 'en-US' });
  };

  const stopListening = () => {
    setIsListening(false);
    SpeechRecognition.stopListening();
    
    // Finalize command when stopping manually
    if (transcript && transcript.trim().length > 3) {
      setFinalCommand(transcript.trim());
    }
  };

  const handleManualCommand = () => {
    if (manualCommand.trim()) {
      onCommand(manualCommand);
      setManualCommand('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleManualCommand();
    }
  };

  const executeVoiceCommand = () => {
    if (finalCommand.trim()) {
      onCommand(finalCommand);
      setFinalCommand('');
      resetTranscript();
    }
  };

  // Auto-execute final command after it's set
  useEffect(() => {
    if (finalCommand && finalCommand.trim()) {
      // Small delay to show the final command before execution
      setTimeout(() => {
        onCommand(finalCommand);
        setFinalCommand('');
        resetTranscript();
      }, 500);
    }
  }, [finalCommand, onCommand]);

  return (
    <div className="command-panel">
      <div className="system-header">
        <h2>{selectedMissile.toUpperCase()} Control System</h2>
      </div>

      {/* Specifications */}
      <div className="specifications">
        <h3>Specifications</h3>
        <div className="spec-grid">
          <div className="spec-item">
            <span className="spec-label">Speed:</span>
            <span className="spec-value">{missileData.speed}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Range:</span>
            <span className="spec-value">{missileData.range}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Altitude:</span>
            <span className="spec-value">{missileData.altitude}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Guidance:</span>
            <span className="spec-value">{missileData.guidance}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Warhead:</span>
            <span className="spec-value">{missileData.warhead}</span>
          </div>
        </div>
      </div>

      {/* Voice Control Section */}
      <div className="voice-control">
        <h3>Voice Control</h3>
        <div className="voice-buttons">
          <button 
            className={`voice-button ${isListening ? 'listening' : ''}`}
            onClick={isListening ? stopListening : startListening}
          >
            {isListening ? 'Stop Voice Command' : 'Start Voice Command'}
          </button>
          {finalCommand && (
            <button className="execute-voice-button" onClick={executeVoiceCommand}>
              Execute Final Command
            </button>
          )}
        </div>
        
        {isListening && transcript && (
          <div className="voice-transcript">
            <span>Listening: {transcript}</span>
            <div className="listening-note">
              Speak your complete command. Will execute after 2 seconds of silence.
            </div>
          </div>
        )}
        
        {finalCommand && (
          <div className="final-command">
            <span>Final Command: {finalCommand}</span>
            <div className="execute-note">
              Executing in 0.5 seconds...
            </div>
          </div>
        )}
      </div>

      {/* Manual Command Input */}
      <div className="mission-command">
        <h3>Mission Command</h3>
        <div className="command-input-container">
          <input
            type="text"
            className="command-input"
            placeholder="Enter mission command..."
            value={manualCommand}
            onChange={(e) => setManualCommand(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button className="execute-button" onClick={handleManualCommand}>
            Execute Command
          </button>
        </div>

        {/* Sample Commands */}
        <div className="sample-commands">
          <h4>Sample Commands:</h4>
          <div className="command-samples">
            <div onClick={() => setManualCommand('Set target coordinates 28.6139°N, 77.2090°E')}>
              Set target coordinates 28.6139°N, 77.2090°E
            </div>
            <div onClick={() => setManualCommand(`Launch sequence initiated for ${selectedMissile.toUpperCase()}`)}>
              Launch sequence initiated for {selectedMissile.toUpperCase()}
            </div>
            <div onClick={() => setManualCommand('Abort mission - return to base')}>
              Abort mission - return to base
            </div>
            <div onClick={() => setManualCommand('Attack same location (anomaly trigger)')}>
              Attack same location (anomaly trigger)
            </div>
            <div onClick={() => setManualCommand('System diagnostic check')}>
              System diagnostic check
            </div>
          </div>
        </div>
      </div>

      {/* Command History */}
      <div className="command-history">
        <h3>Command History</h3>
        <div className="history-list">
          {commandHistory.slice(-5).reverse().map((entry, index) => (
            <div 
              key={index} 
              className={`history-entry ${entry.anomaly ? 'anomaly' : ''}`}
            >
              <span className="timestamp">{entry.timestamp}</span>
              <span className="command-text">{entry.command}</span>
              {entry.anomaly && <span className="anomaly-flag">⚠️ ANOMALY</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Anomaly Alert */}
      {isAnomalyDetected && (
        <div className="anomaly-alert">
          <h3>⚠️ ANOMALY DETECTED</h3>
          <p>Suspicious command pattern identified. ML model flagged potential security threat.</p>
        </div>
      )}
    </div>
  );
};

export default VoiceCommandPanel;
