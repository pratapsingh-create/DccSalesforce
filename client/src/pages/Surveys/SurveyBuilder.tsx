import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState, AppDispatch } from '../../store/store'
import {
  fetchSurveys,
  createSurvey,
  updateSurvey,
  publishSurvey,
  setSelectedSurvey,
} from '../../store/slices/surveysSlice'
import {
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  DocumentDuplicateIcon,
  CheckCircleIcon,
  XMarkIcon,
  ArrowUpIcon,
  ArrowDownIcon,
} from '@heroicons/react/24/outline'

const SurveyBuilder: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { surveys, loading } = useSelector((state: RootState) => state.surveys)
  const { user } = useSelector((state: RootState) => state.auth)
  
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingSurvey, setEditingSurvey] = useState<any>(null)
  const [surveyForm, setSurveyForm] = useState({
    title: '',
    description: '',
    category: 'cooler_inspection',
    targetRoles: ['sales_person'],
    fields: [] as any[],
    expiresAt: '',
  })

  useEffect(() => {
    dispatch(fetchSurveys())
  }, [dispatch])

  const fieldTypes = [
    { value: 'text', label: 'Text Input', icon: '📝' },
    { value: 'textarea', label: 'Text Area', icon: '📄' },
    { value: 'select', label: 'Dropdown', icon: '📋' },
    { value: 'radio', label: 'Radio Buttons', icon: '🔘' },
    { value: 'checkbox', label: 'Checkboxes', icon: '☑️' },
    { value: 'number', label: 'Number', icon: '🔢' },
    { value: 'date', label: 'Date', icon: '📅' },
    { value: 'rating', label: 'Rating', icon: '⭐' },
    { value: 'image', label: 'Image Upload', icon: '📷' },
    { value: 'signature', label: 'Signature', icon: '✍️' },
  ]

  const surveyCategories = [
    { value: 'cooler_inspection', label: 'Cooler Inspection' },
    { value: 'customer_feedback', label: 'Customer Feedback' },
    { value: 'outlet_audit', label: 'Outlet Audit' },
    { value: 'competitor_analysis', label: 'Competitor Analysis' },
    { value: 'brand_visibility', label: 'Brand Visibility' },
    { value: 'general', label: 'General Survey' },
  ]

  const userRoles = [
    { value: 'sales_person', label: 'Sales Person' },
    { value: 'merchandiser', label: 'Merchandiser' },
    { value: 'cooler_technician', label: 'Cooler Technician' },
    { value: 'sales_supervisor', label: 'Sales Supervisor' },
    { value: 'coordinator', label: 'Sales Coordinator' },
    { value: 'sales_manager', label: 'Sales Manager' },
  ]

  const addField = () => {
    const newField = {
      id: Date.now().toString(),
      type: 'text',
      label: 'New Field',
      placeholder: '',
      required: false,
      options: [],
      order: surveyForm.fields.length,
    }
    setSurveyForm({
      ...surveyForm,
      fields: [...surveyForm.fields, newField],
    })
  }

  const updateField = (fieldId: string, updates: any) => {
    setSurveyForm({
      ...surveyForm,
      fields: surveyForm.fields.map(field =>
        field.id === fieldId ? { ...field, ...updates } : field
      ),
    })
  }

  const removeField = (fieldId: string) => {
    setSurveyForm({
      ...surveyForm,
      fields: surveyForm.fields.filter(field => field.id !== fieldId),
    })
  }

  const moveField = (fieldId: string, direction: 'up' | 'down') => {
    const fields = [...surveyForm.fields]
    const index = fields.findIndex(f => f.id === fieldId)
    
    if (direction === 'up' && index > 0) {
      [fields[index], fields[index - 1]] = [fields[index - 1], fields[index]]
    } else if (direction === 'down' && index < fields.length - 1) {
      [fields[index], fields[index + 1]] = [fields[index + 1], fields[index]]
    }
    
    setSurveyForm({ ...surveyForm, fields })
  }

  const handleSaveSurvey = () => {
    const surveyData = {
      ...surveyForm,
      createdBy: user?.id || '',
      createdByName: `${user?.firstName} ${user?.lastName}`,
      isActive: true,
      isPublished: false,
    }

    if (editingSurvey) {
      dispatch(updateSurvey({ id: editingSurvey.id, ...surveyData }))
    } else {
      dispatch(createSurvey(surveyData))
    }

    setShowCreateModal(false)
    setEditingSurvey(null)
    setSurveyForm({
      title: '',
      description: '',
      category: 'cooler_inspection',
      targetRoles: ['sales_person'],
      fields: [],
      expiresAt: '',
    })
  }

  const handlePublishSurvey = (surveyId: string) => {
    dispatch(publishSurvey(surveyId))
  }

  const getCategoryBadge = (category: string) => {
    const colors = {
      cooler_inspection: 'bg-blue-100 text-blue-800',
      customer_feedback: 'bg-green-100 text-green-800',
      outlet_audit: 'bg-purple-100 text-purple-800',
      competitor_analysis: 'bg-orange-100 text-orange-800',
      brand_visibility: 'bg-pink-100 text-pink-800',
      general: 'bg-gray-100 text-gray-800',
    }
    
    return colors[category as keyof typeof colors] || colors.general
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Survey Builder</h1>
          <p className="text-gray-600">Create and manage surveys for field operations</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          Create Survey
        </button>
      </div>

      {/* Surveys Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {surveys.map((survey) => (
          <div key={survey.id} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{survey.title}</h3>
                <p className="text-sm text-gray-500">{survey.description}</p>
              </div>
              <div className="flex items-center space-x-1">
                {survey.isPublished ? (
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    Published
                  </span>
                ) : (
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                    Draft
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Category:</span>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryBadge(survey.category)}`}>
                  {survey.category.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Fields:</span>
                <span className="font-medium">{survey.fields.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Responses:</span>
                <span className="font-medium">{survey.responseCount}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Target Roles:</span>
                <span className="font-medium">{survey.targetRoles.length} roles</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-500">
                Created by {survey.createdByName}
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => dispatch(setSelectedSurvey(survey))}
                  className="p-2 text-gray-400 hover:text-gray-600"
                >
                  <EyeIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    setEditingSurvey(survey)
                    setSurveyForm({
                      title: survey.title,
                      description: survey.description,
                      category: survey.category,
                      targetRoles: survey.targetRoles,
                      fields: survey.fields,
                      expiresAt: survey.expiresAt || '',
                    })
                    setShowCreateModal(true)
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600"
                >
                  <PencilIcon className="h-4 w-4" />
                </button>
                {!survey.isPublished && (
                  <button
                    onClick={() => handlePublishSurvey(survey.id)}
                    className="p-2 text-green-400 hover:text-green-600"
                  >
                    <CheckCircleIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Survey Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-gray-900">
                  {editingSurvey ? 'Edit Survey' : 'Create New Survey'}
                </h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Survey Title
                    </label>
                    <input
                      type="text"
                      value={surveyForm.title}
                      onChange={(e) => setSurveyForm({ ...surveyForm, title: e.target.value })}
                      className="input-field"
                      placeholder="Enter survey title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <select
                      value={surveyForm.category}
                      onChange={(e) => setSurveyForm({ ...surveyForm, category: e.target.value })}
                      className="input-field"
                    >
                      {surveyCategories.map((category) => (
                        <option key={category.value} value={category.value}>
                          {category.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={surveyForm.description}
                    onChange={(e) => setSurveyForm({ ...surveyForm, description: e.target.value })}
                    rows={3}
                    className="input-field"
                    placeholder="Enter survey description"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Target Roles
                    </label>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {userRoles.map((role) => (
                        <label key={role.value} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={surveyForm.targetRoles.includes(role.value)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSurveyForm({
                                  ...surveyForm,
                                  targetRoles: [...surveyForm.targetRoles, role.value],
                                })
                              } else {
                                setSurveyForm({
                                  ...surveyForm,
                                  targetRoles: surveyForm.targetRoles.filter(r => r !== role.value),
                                })
                              }
                            }}
                            className="mr-2"
                          />
                          {role.label}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Expires At (Optional)
                    </label>
                    <input
                      type="datetime-local"
                      value={surveyForm.expiresAt}
                      onChange={(e) => setSurveyForm({ ...surveyForm, expiresAt: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>

                {/* Survey Fields */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-medium text-gray-900">Survey Fields</h4>
                    <button
                      onClick={addField}
                      className="btn-primary text-sm flex items-center"
                    >
                      <PlusIcon className="h-4 w-4 mr-1" />
                      Add Field
                    </button>
                  </div>

                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {surveyForm.fields.map((field, index) => (
                      <div key={field.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm font-medium text-gray-700">Field {index + 1}</span>
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => moveField(field.id, 'up')}
                              disabled={index === 0}
                              className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                            >
                              <ArrowUpIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => moveField(field.id, 'down')}
                              disabled={index === surveyForm.fields.length - 1}
                              className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                            >
                              <ArrowDownIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => removeField(field.id)}
                              className="p-1 text-red-400 hover:text-red-600"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Field Type
                            </label>
                            <select
                              value={field.type}
                              onChange={(e) => updateField(field.id, { type: e.target.value })}
                              className="input-field text-sm"
                            >
                              {fieldTypes.map((type) => (
                                <option key={type.value} value={type.value}>
                                  {type.icon} {type.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Label
                            </label>
                            <input
                              type="text"
                              value={field.label}
                              onChange={(e) => updateField(field.id, { label: e.target.value })}
                              className="input-field text-sm"
                              placeholder="Field label"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Placeholder
                            </label>
                            <input
                              type="text"
                              value={field.placeholder || ''}
                              onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                              className="input-field text-sm"
                              placeholder="Placeholder text"
                            />
                          </div>
                        </div>

                        {(field.type === 'select' || field.type === 'radio' || field.type === 'checkbox') && (
                          <div className="mt-3">
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                              Options (one per line)
                            </label>
                            <textarea
                              value={field.options?.join('\n') || ''}
                              onChange={(e) => updateField(field.id, { 
                                options: e.target.value.split('\n').filter(opt => opt.trim()) 
                              })}
                              rows={3}
                              className="input-field text-sm"
                              placeholder="Option 1&#10;Option 2&#10;Option 3"
                            />
                          </div>
                        )}

                        <div className="mt-3 flex items-center">
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={field.required}
                              onChange={(e) => updateField(field.id, { required: e.target.checked })}
                              className="mr-2"
                            />
                            <span className="text-sm text-gray-700">Required field</span>
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveSurvey}
                    disabled={!surveyForm.title || surveyForm.fields.length === 0}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {editingSurvey ? 'Update Survey' : 'Create Survey'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SurveyBuilder