import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { User, FileText, Calendar, DollarSign, MapPin } from 'lucide-react';

const KanbanBoard = ({ applications, onStatusUpdate }) => {
    const [columns, setColumns] = useState({});

    // Define columns in order
    const columnOrder = ['applied', 'shortlisted', 'interview', 'hired', 'rejected'];
    const columnLabels = {
        applied: 'Applied',
        shortlisted: 'Shortlisted',
        interview: 'Interview',
        hired: 'Hired',
        rejected: 'Rejected'
    };

    const columnColors = {
        applied: 'bg-blue-50 border-blue-200',
        shortlisted: 'bg-yellow-50 border-yellow-200',
        interview: 'bg-purple-50 border-purple-200',
        hired: 'bg-green-50 border-green-200',
        rejected: 'bg-red-50 border-red-200'
    };

    useEffect(() => {
        // Group initial applications by status
        const grouped = {
            applied: [],
            shortlisted: [],
            interview: [],
            hired: [],
            rejected: []
        };

        applications.forEach(app => {
            if (grouped[app.status]) {
                grouped[app.status].push(app);
            } else {
                // Fallback for unknown status
                grouped.applied.push(app);
            }
        });

        setColumns(grouped);
    }, [applications]);

    const onDragEnd = (result) => {
        if (!result.destination) return;

        const { source, destination } = result;

        // Return if dropped in same place
        if (source.droppableId === destination.droppableId && source.index === destination.index) {
            return;
        }

        const sourceColumn = [...columns[source.droppableId]];
        const destColumn = [...columns[destination.droppableId]];
        const [removed] = sourceColumn.splice(source.index, 1);

        // Optimistically update status
        const updatedApp = { ...removed, status: destination.droppableId };
        destColumn.splice(destination.index, 0, updatedApp);

        setColumns({
            ...columns,
            [source.droppableId]: sourceColumn,
            [destination.droppableId]: destColumn
        });

        // Trigger API update
        onStatusUpdate(removed._id, destination.droppableId);
    };

    const getMatchScoreColor = (score) => {
        if (score >= 80) return 'bg-green-100 text-green-800';
        if (score >= 50) return 'bg-yellow-100 text-yellow-800';
        return 'bg-gray-100 text-gray-800';
    };

    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex h-full gap-4 overflow-x-auto pb-4">
                {columnOrder.map(columnId => (
                    <div key={columnId} className={`flex-shrink-0 w-80 rounded-lg border flex flex-col max-h-[calc(100vh-200px)] ${columnColors[columnId]}`}>
                        <div className="p-3 font-bold text-gray-700 flex justify-between items-center border-b border-gray-200/50 bg-white/50 rounded-t-lg">
                            <span>{columnLabels[columnId]}</span>
                            <span className="bg-white px-2 py-0.5 rounded-full text-xs shadow-sm text-gray-500">
                                {columns[columnId]?.length || 0}
                            </span>
                        </div>

                        <Droppable droppableId={columnId}>
                            {(provided, snapshot) => (
                                <div
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    className={`p-3 flex-1 overflow-y-auto space-y-3 min-h-[100px] transition-colors ${snapshot.isDraggingOver ? 'bg-black/5' : ''}`}
                                >
                                    {columns[columnId]?.map((app, index) => (
                                        <Draggable key={app._id} draggableId={app._id} index={index}>
                                            {(provided, snapshot) => (
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    {...provided.dragHandleProps}
                                                    className={`bg-white p-4 rounded-lg shadow-sm border border-gray-100 group hover:shadow-md transition-shadow ${snapshot.isDragging ? 'shadow-xl ring-2 ring-blue-500 rotate-1' : ''}`}
                                                >
                                                    <div className="flex justify-between items-start mb-2">
                                                        <h4 className="font-bold text-gray-900 line-clamp-1">{app.candidateId.name}</h4>
                                                        <a
                                                            href={app.resumeUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-gray-400 hover:text-blue-600 transition-colors"
                                                            title="View Resume"
                                                        >
                                                            <FileText className="w-4 h-4" />
                                                        </a>
                                                    </div>

                                                    <div className="text-xs text-gray-500 space-y-1 mb-3">
                                                        <div className="flex items-center">
                                                            <User className="w-3 h-3 mr-1.5" />
                                                            {app.candidateId.email}
                                                        </div>
                                                        <div className="flex items-center">
                                                            <Calendar className="w-3 h-3 mr-1.5" />
                                                            Applied {new Date(app.createdAt).toLocaleDateString()}
                                                        </div>
                                                    </div>

                                                    {app.aiScore > 0 && (
                                                        <div className={`text-xs px-2 py-1 rounded inline-flex items-center font-medium ${getMatchScoreColor(app.aiScore)}`}>
                                                            AI Match: {app.aiScore}%
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </div>
                ))}
            </div>
        </DragDropContext>
    );
};

export default KanbanBoard;
