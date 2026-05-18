import React, { useState, useCallback } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Position,
  MarkerType,
  Handle,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Plus, Link, Unlink, Trash2 } from 'lucide-react';

// Enhanced node component with editing capability
const BasicNode = ({ data, selected }) => {
  const [label, setLabel] = React.useState(data.label);
  const isEditing = data.isEditing || false;
  const onLabelChange = data.onLabelChange || (() => {});
  const onEditEnd = data.onEditEnd || (() => {});

  React.useEffect(() => {
    setLabel(data.label);
  }, [data.label]);

  const handleChange = (e) => {
    setLabel(e.target.value);
  };

  const handleBlur = () => {
    if (label.trim()) {
      onLabelChange(label);
    } else {
      setLabel(data.label);
    }
    onEditEnd();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleBlur();
    } else if (e.key === 'Escape') {
      setLabel(data.label);
      onEditEnd();
    }
  };

  return (
    <div className={`px-4 py-2 shadow-lg rounded-lg bg-blue-500 text-white border-2 cursor-pointer ${selected ? 'border-yellow-400 ring-2 ring-yellow-200' : 'border-blue-600'} transition-all`}>
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-white border-2 border-blue-500" />
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-white border-2 border-blue-500" />
      <Handle type="target" position={Position.Left} className="w-3 h-3 bg-white border-2 border-blue-500" />
      <Handle type="source" position={Position.Right} className="w-3 h-3 bg-white border-2 border-blue-500" />
      
      {isEditing ? (
        <input
          type="text"
          value={label}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          autoFocus
          className="w-full text-sm font-medium text-blue-500 bg-white rounded px-1 py-0.5 border border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <div className="text-sm font-medium">{label}</div>
      )}
    </div>
  );
};

const nodeTypes = {
  basic: BasicNode,
};

const WorkingMindMap = ({ topic = "Project Planning", initialNodes: propNodes, initialEdges: propEdges }) => {
  // Convert generated diagram content to React Flow format if provided
  const convertNodesToReactFlow = (nodes) => {
    if (!nodes || nodes.length === 0) return getDefaultNodes();
    
    // Map to store positioning info
    const nodeMap = new Map();
    nodes.forEach(n => nodeMap.set(String(n.id), n));
    
    // Calculate positions using a tree layout algorithm
    const positions = new Map();
    
    // Root node at center top
    const rootNode = nodes.find(n => !n.parent || n.parent === null || n.parent === '0');
    if (rootNode) {
      positions.set(String(rootNode.id), { x: 400, y: 50 });
    }
    
    // Group children by parent
    const childrenByParent = {};
    nodes.forEach(node => {
      if (node.parent && node.parent !== null && String(node.parent) !== '0') {
        const parentId = String(node.parent);
        if (!childrenByParent[parentId]) childrenByParent[parentId] = [];
        childrenByParent[parentId].push(node);
      }
    });
    
    // Position children around their parents
    let yOffset = 200;
    Object.entries(childrenByParent).forEach(([parentId, children]) => {
      const parentPos = positions.get(parentId) || { x: 400, y: 50 };
      const spacing = 200;
      const totalWidth = children.length * spacing;
      const startX = parentPos.x - (totalWidth / 2);
      
      children.forEach((child, idx) => {
        positions.set(String(child.id), {
          x: startX + (idx * spacing),
          y: yOffset
        });
      });
      
      yOffset += 150;
    });
    
    // Also position root-level branches
    const rootBranches = nodes.filter(n => n.parent === '0' || n.parent === 'root' || (n.parent && String(n.parent) === '0'));
    if (rootBranches.length > 0) {
      const spacing = 300;
      const totalWidth = rootBranches.length * spacing;
      const startX = 250 - (totalWidth / 2);
      
      rootBranches.forEach((branch, idx) => {
        if (!positions.has(String(branch.id))) {
          positions.set(String(branch.id), {
            x: startX + (idx * spacing),
            y: 200
          });
        }
      });
    }
    
    // Create React Flow nodes with positions
    return nodes.map(node => {
      const nodeId = String(node.id);
      const pos = positions.get(nodeId) || { x: 300 + Math.random() * 200, y: 300 + Math.random() * 200 };
      return {
        id: nodeId,
        type: 'basic',
        position: pos,
        data: { label: node.label }
      };
    });
  };
  
  const convertEdgesToReactFlow = (edges) => {
    if (!edges || edges.length === 0) return getDefaultEdges();
    
    const colors = ['#ef4444', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];
    return edges.map((edge, idx) => ({
      id: `e${String(edge.from)}-${String(edge.to)}`,
      source: String(edge.from),
      target: String(edge.to),
      type: 'smoothstep',
      animated: true,
      style: { strokeWidth: 3, stroke: colors[idx % colors.length] },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: colors[idx % colors.length],
      }
    }));
  };
  
  const getDefaultNodes = () => [
    {
      id: '1',
      type: 'basic',
      position: { x: 250, y: 100 },
      data: { label: topic },
    },
    {
      id: '2',
      type: 'basic',
      position: { x: 100, y: 200 },
      data: { label: 'Ideas' },
    },
    {
      id: '3',
      type: 'basic',
      position: { x: 400, y: 200 },
      data: { label: 'Goals' },
    },
  ];
  
  const getDefaultEdges = () => [
    {
      id: 'e1-2',
      source: '1',
      target: '2',
      type: 'smoothstep',
      animated: true,
      style: { strokeWidth: 3, stroke: '#ef4444' },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#ef4444',
      },
    },
    {
      id: 'e1-3',
      source: '1',
      target: '3',
      type: 'smoothstep',
      animated: true,
      style: { strokeWidth: 3, stroke: '#10b981' },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#10b981',
      },
    },
  ];

  const initialNodes = propNodes ? convertNodesToReactFlow(propNodes) : getDefaultNodes();
  const initialEdges = propEdges ? convertEdgesToReactFlow(propEdges) : getDefaultEdges();

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [connectionMode, setConnectionMode] = useState(false);
  const [selectedNodes, setSelectedNodes] = useState([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [editingNodeId, setEditingNodeId] = useState(null);

  const onConnect = useCallback(
    (params) => {
      const newEdge = {
        ...params,
        type: 'smoothstep',
        animated: true,
        style: { strokeWidth: 3, stroke: '#3b82f6' },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#3b82f6',
        },
      };
      setEdges((eds) => addEdge(newEdge, eds));
    },
    [setEdges]
  );

  // Handle node label updates
  const handleNodeLabelChange = useCallback((nodeId, newLabel) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, label: newLabel } } : node
      )
    );
  }, [setNodes]);

  // Handle double-click to edit node
  const handleNodeDoubleClick = useCallback((event, node) => {
    setEditingNodeId(node.id);
  }, []);

  // Delete selected nodes
  const deleteSelectedNodes = useCallback(() => {
    setNodes((nds) => {
      const nodesToDelete = nds.filter((node) => node.selected);
      const nodeIdsToDelete = nodesToDelete.map((node) => node.id);
      return nds.filter((node) => !node.selected);
    });
    // Also remove edges connected to deleted nodes
    setEdges((eds) =>
      eds.filter((edge) => {
        const nodeToDelete = nodes.find((n) => n.selected && (n.id === edge.source || n.id === edge.target));
        return !nodeToDelete;
      })
    );
  }, [setNodes, setEdges, nodes]);

  // Manual connection mode - click two nodes to connect them
  const handleNodeClick = useCallback((event, node) => {
    // Handle double-click for editing
    if (event.detail === 2) {
      handleNodeDoubleClick(event, node);
      return;
    }

    if (connectionMode) {
      if (selectedNodes.length === 0) {
        setSelectedNodes([node.id]);
        setIsConnecting(true);
      } else if (selectedNodes.length === 1 && selectedNodes[0] !== node.id) {
        // Create connection between first selected and current node
        const sourceId = selectedNodes[0];
        const targetId = node.id;
        
        onConnect({
          source: sourceId,
          target: targetId,
          sourceHandle: null,
          targetHandle: null,
        });
        
        setSelectedNodes([]);
        setConnectionMode(false);
        setIsConnecting(false);
      }
    }
  }, [connectionMode, selectedNodes, onConnect, handleNodeDoubleClick]);

  const addNode = () => {
    const newNode = {
      id: `node-${nodes.length + 1}`,
      type: 'basic',
      position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
      data: { label: `Node ${nodes.length + 1}` },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  // Delete selected edges
  const deleteSelectedEdges = useCallback(() => {
    setEdges((eds) => eds.filter(edge => !edge.selected));
  }, [setEdges]);

  // Clear all connections
  const clearAllConnections = useCallback(() => {
    if (window.confirm('Are you sure you want to remove all connections?')) {
      setEdges([]);
    }
  }, [setEdges]);

  return (
    <div className="w-full h-[600px] border rounded-lg bg-gray-50">
      {/* Enhanced Controls */}
      <div className="p-3 border-b bg-white flex items-center gap-4 flex-wrap">
        <h3 className="text-lg font-semibold">Mind Map: {topic}</h3>
        
        {/* Connection Tools */}
        <div className="flex items-center gap-2 border-r border-gray-300 pr-4">
          <button
            onClick={() => {
              setConnectionMode(!connectionMode);
              setSelectedNodes([]);
              setIsConnecting(false);
            }}
            className={`flex items-center gap-1 px-3 py-1 rounded border transition-all ${
              connectionMode
                ? 'bg-blue-500 text-white border-blue-500'
                : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
            }`}
            title={connectionMode ? 'Exit connection mode' : 'Enter connection mode - click two nodes to connect them'}
          >
            <Link size={16} />
            {connectionMode ? 'Exit Connect' : 'Connect Nodes'}
          </button>
          
          {edges.length > 0 && (
            <>
              <button
                onClick={deleteSelectedEdges}
                className="flex items-center gap-1 px-3 py-1 rounded border bg-orange-50 text-orange-600 border-orange-300 hover:bg-orange-100 transition-all"
                title="Delete selected connections/edges (click an edge to select it)"
              >
                <Trash2 size={16} />
                Delete Connection
              </button>
              
              <button
                onClick={clearAllConnections}
                className="flex items-center gap-1 px-3 py-1 rounded border bg-red-50 text-red-600 border-red-300 hover:bg-red-100 transition-all"
                title="Remove all connections"
              >
                <Unlink size={16} />
                Clear All
              </button>
            </>
          )}
        </div>

      {/* Node Tools */}
        <button
          onClick={addNode}
          className="flex items-center gap-1 px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
          title="Add a new node to the mind map"
        >
          <Plus size={16} />
          Add Node
        </button>

        {nodes.some(n => n.selected) && (
          <button
            onClick={deleteSelectedNodes}
            className="flex items-center gap-1 px-3 py-1 rounded border bg-red-50 text-red-600 border-red-300 hover:bg-red-100 transition-all"
            title="Delete selected nodes (click a node to select it)"
          >
            <Trash2 size={16} />
            Delete Node
          </button>
        )}
        
        {/* Status */}
        <div className="text-sm text-gray-600 ml-auto space-y-1">
          <div>
            Nodes: {nodes.length} | Connections: {edges.length}
          </div>
          <div className="text-xs text-gray-500 space-y-1">
            <div>💡 Double-click nodes to edit | Click to select | Drag to move</div>
            <div>🔗 Select edges to delete them | Select nodes to delete them with edges</div>
          </div>
          {connectionMode && isConnecting && (
            <span className="block text-blue-600 font-medium">
              Click target node to connect
            </span>
          )}
          {connectionMode && !isConnecting && (
            <span className="block text-blue-600 font-medium">
              Connection Mode: Click first node
            </span>
          )}
        </div>
      </div>
      
      {/* Mind Map */}
      <div className="h-[calc(100%-60px)]">
        <ReactFlow
          nodes={nodes.map((node) => ({
            ...node,
            data: {
              ...node.data,
              isEditing: editingNodeId === node.id,
              onLabelChange: (newLabel) => handleNodeLabelChange(node.id, newLabel),
              onEditEnd: () => setEditingNodeId(null),
            },
          }))}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={handleNodeClick}
          onNodeDoubleClick={handleNodeDoubleClick}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          nodesDraggable={!connectionMode && editingNodeId === null}
          nodesConnectable={true}
          elementsSelectable={true}
        >
          <Controls />
          <MiniMap />
          <Background color="#aaa" gap={16} />
        </ReactFlow>
      </div>
    </div>
  );
};

// Wrapper with provider
const WorkingMindMapWrapper = (props) => {
  return (
    <ReactFlowProvider>
      <WorkingMindMap {...props} />
    </ReactFlowProvider>
  );
};

export default WorkingMindMapWrapper;