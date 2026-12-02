import { useTranslation } from 'react-i18next'
/**
 * PROTOTYPE – Unified Chore Toolbar
 *
 * Proposed design to replace the current 3-surface layout:
 *   OLD: [Search] [Sort+Group+AssigneeFilter+CreateFilter] [ProjectSelector] [View] [Multiselect]
 *        + FilterBar (Due Date / Priority / Labels chips row)
 *        + FilterSection (saved/pinned filter chips row)
 *
 *   NEW: [Search] [Filter(n)] [Group ▾] [View] [Multiselect]
 *        + active filter chips appear inline next to Filter button
 *        + Filter button opens ONE unified bottom sheet containing:
 *            Assignee · Created By · Status · Priority · Due Date · Labels · Projects · Points
 *            + Saved Filters section
 *
 * How to try it: in MyChores.jsx, replace the <Box sx={{display:'flex'...}}> toolbar block
 * and the two rows below it (FilterBar + FilterSection) with:
 *   <ChoreToolbar ... />
 */

import {
  ArrowDropDown,
  CalendarMonth,
  Check,
  CheckBox,
  CheckBoxOutlineBlank,
  FilterList,
  Save,
  Sort,
  Tune,
  ViewAgenda,
  ViewComfy,
  ViewModule,
} from '@mui/icons-material'
import {
  Badge,
  Box,
  Button,
  ButtonGroup,
  Chip,
  Divider,
  IconButton,
  Input,
  Menu,
  MenuItem,
  Typography,
} from '@mui/joy'
import { useEffect, useRef, useState } from 'react'
import BottomSheetModal from '../../../components/common/BottomSheetModal'
import ActiveFilterChips from '../../../components/common/filter/ActiveFilterChips'
import { Z_INDEX } from '../../../constants/zIndex'
import KeyboardShortcutHint from '../../../components/common/KeyboardShortcutHint'
import { FILTER_COLORS } from '../../../utils/Colors'
import Priorities from '../../../utils/Priorities'
import FilterBuilderContent, {
  POINTS_OPERATORS,
  conditionsToSelections,
  defaultSelections,
  selectionsToConditions,
} from './FilterBuilderContent'
import SearchBar from './SearchBar'
import ProjectSelector from '../../components/ProjectSelector'

// ─── sub-components for the Display sheet ────────────────────────────────────

const SectionHeader = ({ icon, label, badge }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
    {icon && (
      <Box
        sx={{
          color: 'text.secondary',
          display: 'flex',
          alignItems: 'center',
          '& svg': { fontSize: 18 },
        }}
      >
        {icon}
      </Box>
    )}
    <Typography level='title-sm' fontWeight={600}>
      {label}
    </Typography>
    {badge != null && (
      <Chip
        size='sm'
        variant='solid'
        color='primary'
        sx={{ ml: 'auto', fontSize: '0.7rem', height: 20 }}
      >
        {badge}
      </Chip>
    )}
  </Box>
)

const OptionChips = ({ options, selected, multi, onToggle }) => (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
    {options.map(opt => {
      const isSelected = multi
        ? (selected || []).includes(opt.value)
        : selected === opt.value
      return (
        <Chip
          key={opt.value}
          variant={isSelected ? 'solid' : 'soft'}
          color={isSelected ? (opt.color ?? 'primary') : 'neutral'}
          startDecorator={
            opt.icon != null ? (
              isSelected ? (
                <Check sx={{ fontSize: 14 }} />
              ) : (
                opt.icon
              )
            ) : undefined
          }
          onClick={() => onToggle(opt.value)}
          sx={{
            py: 0.64,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            userSelect: 'none',
            '&:hover': { opacity: 0.85 },
          }}
        >
          {opt.label}
        </Chip>
      )
    })}
  </Box>
)

// ─── main component ───────────────────────────────────────────────────────────

/**
 * Props:
 *  -- Advanced filter (filter sheet) --
 *  members           – circle members for Assignee / Created By sections
 *  labels            – user labels for Labels section
 *  projects          – projects list (projectsWithDefault) for Projects section + Display sheet
 *  tempFilter        – current temp filter object { conditions, operator } or null
 *  tempFilterMeta    – metadata for temp filter, including saved-filter edit source when applicable
 *  applyTempFilter   – (filter) => void  — called immediately as selections change
 *  clearTempFilter   – () => void
 *  saveFilter        – (filterData) => Promise  — saves as a named filter
 *  updateFilter      – (filterId, filterData) => Promise  — updates an existing saved filter
 *  onFilterSaved     – (name) => void  — called after successful save (for notifications)
 *
 *  -- Result counts --
 *  resultCount / totalCount
 *
 *  -- Clear all --
 *  onClearAllFilters – () => void
 *
 *  -- Saved filters --
 *  savedFilters      – [{ id, name, color, count, isPinned }]
 *  activeFilterId    – number | null
 *  onSavedFilterClick – (id) => void
 *  onSavedFilterEdit  – (filter) => void
 *  onSavedFilterDelete– (id) => void
 *  onSavedFilterPin   – (id) => void
 *
 *  -- Display sheet --
 *  selectedProject   – current project object (for Display sheet section)
 *  onProjectSelect   – (project) => void
 *  selectedAssigneeFilter – 'anyone' | 'assigned_to_me' | 'available_for_me' | 'assigned_to_others'
 *  onAssigneeFilterChange – (key) => void
 *  selectedGroupBy   – 'default' | 'due_date' | 'priority' | 'labels'
 *  onGroupBySelect   – (value) => void
 *  viewMode          – 'default' | 'compact' | 'calendar'
 *  onToggleViewMode  – (value?) => void
 *
 *  -- Multi-select --
 *  isMultiSelectMode – bool
 *  onToggleMultiSelect – () => void
 *
 *  -- Search --
 *  searchTerm / onSearchChange / onSearchClose / searchInputRef
 *  showKeyboardShortcuts
 */
const ChoreToolbar = ({
  // advanced filter
  members = [],
  labels = [],
  projects = [],
  tempFilter,
  tempFilterMeta,
  applyTempFilter,
  clearTempFilter,
  saveFilter,
  updateFilter,
  onFilterSaved,
  // result counts
  resultCount,
  totalCount,
  // clear all
  onClearAllFilters,
  // project (for Display sheet)
  selectedProject,
  onProjectSelect,
  // assignee (for Display sheet)
  selectedAssigneeFilter = 'anyone',
  onAssigneeFilterChange,
  // saved / custom
  savedFilters = [],
  activeFilterId,
  onSavedFilterClick,
  onSavedFilterEdit,
  onSavedFilterDelete,
  onSavedFilterPin,
  // grouping
  selectedGroupBy = 'default',
  onGroupBySelect,
  // view + multiselect
  viewMode = 'default',
  onToggleViewMode,
  isMultiSelectMode,
  onToggleMultiSelect,
  // search
  searchTerm,
  onSearchChange,
  onSearchClose,
  searchInputRef,
  showKeyboardShortcuts,
}) => {
  const [filterSheetOpen, setFilterSheetOpen] = useState(false)
  const { t } = useTranslation('chores')
  const [displaySheetOpen, setDisplaySheetOpen] = useState(false)
  const [localSelections, setLocalSelections] = useState(defaultSelections())
  const [savingFilter, setSavingFilter] = useState(false)
  const [saveFilterName, setSaveFilterName] = useState('')
  const [saveMenuAnchorEl, setSaveMenuAnchorEl] = useState(null)
  const [editingSavedFilter, setEditingSavedFilter] = useState(null)
  const saveMenuRef = useRef(null)
  const activeConditions = selectionsToConditions(localSelections)

  // ── badge counts ─────────────────────────────────────────────────────────────

  const tempConditionCount = tempFilter?.conditions?.length || 0
  const savedFilterActive = activeFilterId != null ? 1 : 0
  const totalActiveCount = tempConditionCount + savedFilterActive
  const hasAnyActive = totalActiveCount > 0

  // ── inline chip strip ────────────────────────────────────────────────────────

  const inlineChips = []

  const getConditionChipLabel = condition => {
    if (!condition?.type) return t('toolbar.filters')

    const typeLabels = {
      assignee: t('filter.assignee'),
      createdBy: t('filter.createdBy'),
      status: t('filter.status'),
      priority: t('filter.priority'),
      label: t('toolbar.labels'),
      project: t('filter.project'),
      dueDate: t('filter.dueDate'),
      points: t('filter.points'),
    }

    const typeLabel = typeLabels[condition.type] || t('toolbar.filters')
    const prefix = condition.operator === 'isNot' ? t('filter.not') : ''

    if (condition.type === 'dueDate') {
      const dueDateLabel = t(`filter.due.${condition.operator}`, {
        defaultValue: t('filter.custom'),
      })
      return `${typeLabel}: ${dueDateLabel}`
    }

    if (condition.type === 'points') {
      const pointsOp =
        POINTS_OPERATORS.find(o => o.value === condition.operator)?.label ||
        condition.operator ||
        ''
      return `${typeLabel} ${pointsOp} ${condition.value ?? 0}`
    }

    const rawValues = Array.isArray(condition.value)
      ? condition.value
      : condition.value != null
        ? [condition.value]
        : []

    const resolveLabel = value => {
      if (condition.type === 'assignee' || condition.type === 'createdBy') {
        const member = members.find(m => m.userId === value)
        return member?.displayName || member?.username || String(value)
      }
      if (condition.type === 'status') {
        return t(`filter.statuses.${value}`, { defaultValue: String(value) })
      }
      if (condition.type === 'priority') {
        return Priorities.find(p => p.value === value)?.name || String(value)
      }
      if (condition.type === 'label') {
        return labels.find(l => l.id === value)?.name || String(value)
      }
      if (condition.type === 'project') {
        if (value === 'default') return t('toolbar.defaultProject')
        return projects.find(p => p.id === value)?.name || String(value)
      }
      return String(value)
    }

    if (rawValues.length === 0) {
      return `${prefix}${typeLabel}`
    }

    if (rawValues.length === 1) {
      return `${prefix}${typeLabel}: ${resolveLabel(rawValues[0])}`
    }

    return `${prefix}${typeLabel} (${rawValues.length})`
  }

  const clearConditionAtIndex = index => {
    const nextConditions = (tempFilter?.conditions || []).filter(
      (_condition, conditionIndex) => conditionIndex !== index,
    )

    if (nextConditions.length === 0) {
      setLocalSelections(defaultSelections())
      clearTempFilter?.()
      return
    }

    const nextFilter = {
      ...tempFilter,
      operator: tempFilter?.operator || 'AND',
      conditions: nextConditions,
    }

    setLocalSelections(conditionsToSelections(nextConditions))
    applyTempFilter?.(nextFilter)
  }

  const activeSavedFilter = savedFilterActive
    ? savedFilters.find(f => f.id === activeFilterId)
    : null

  const activeChipConditions = savedFilterActive
    ? activeSavedFilter?.conditions || []
    : tempFilter?.conditions || []

  activeChipConditions.forEach((condition, index) => {
    inlineChips.push({
      key: `${savedFilterActive ? '__saved' : '__temp'}_${index}`,
      label: getConditionChipLabel(condition),
      onClear: () => {
        if (savedFilterActive) {
          onSavedFilterClick?.(activeFilterId)
          return
        }
        clearConditionAtIndex(index)
      },
    })
  })

  // ── open filter sheet ────────────────────────────────────────────────────────

  const openFilterSheet = () => {
    if (tempFilter?.conditions?.length > 0) {
      setLocalSelections(conditionsToSelections(tempFilter.conditions))
      if (tempFilterMeta?.sourceFilterId) {
        const sourceFilter =
          savedFilters.find(f => f.id === tempFilterMeta.sourceFilterId) || null
        setEditingSavedFilter(
          sourceFilter ||
            (tempFilterMeta.sourceFilterId
              ? {
                  id: tempFilterMeta.sourceFilterId,
                  name: tempFilterMeta.sourceFilterName,
                  description: tempFilterMeta.sourceFilterDescription,
                  color: tempFilterMeta.sourceFilterColor,
                }
              : null),
        )
      } else {
        setEditingSavedFilter(null)
      }
    } else if (activeFilterId) {
      const sf = savedFilters.find(f => f.id === activeFilterId)
      setEditingSavedFilter(sf || null)
      setLocalSelections(
        sf?.conditions
          ? conditionsToSelections(sf.conditions)
          : defaultSelections(),
      )
    } else {
      setEditingSavedFilter(null)
      setLocalSelections(defaultSelections())
    }
    setSavingFilter(false)
    setSaveFilterName('')
    setSaveMenuAnchorEl(null)
    setFilterSheetOpen(true)
  }

  useEffect(() => {
    if (!filterSheetOpen || savingFilter || activeConditions.length === 0) {
      setSaveMenuAnchorEl(null)
    }
  }, [filterSheetOpen, savingFilter, activeConditions.length])

  // ── selection changes → apply temp filter immediately ────────────────────────

  const handleSelectionsChange = updater => {
    setLocalSelections(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      const conditions = selectionsToConditions(next)
      if (conditions.length > 0) {
        applyTempFilter?.(
          { conditions, operator: 'AND' },
          editingSavedFilter
            ? {
                name: editingSavedFilter.name,
                description: editingSavedFilter.description,
                sourceFilterId: editingSavedFilter.id,
                sourceFilterName: editingSavedFilter.name,
                sourceFilterDescription: editingSavedFilter.description,
                sourceFilterColor: editingSavedFilter.color,
                isEditingSavedFilter: true,
              }
            : null,
        )
      } else {
        clearTempFilter?.()
      }
      return next
    })
  }

  // ── save filter ───────────────────────────────────────────────────────────────

  const handleSaveFilter = () => {
    const name = saveFilterName.trim()
    if (!name) return
    const conditions = selectionsToConditions(localSelections)
    if (conditions.length === 0) return

    const usedColors = savedFilters.map(f => f.color)
    const color =
      FILTER_COLORS.find(c => !usedColors.includes(c.value))?.value ??
      FILTER_COLORS[0].value

    saveFilter?.({
      name,
      description: '',
      color,
      conditions,
      operator: 'AND',
    })?.then?.(() => {
      applyTempFilter?.({ conditions, operator: 'AND' }, { name })
      onFilterSaved?.(name)
    })

    setSavingFilter(false)
    setSaveFilterName('')
    setFilterSheetOpen(false)
  }

  const handleUpdateFilter = () => {
    if (!editingSavedFilter?.id || !updateFilter) return

    const conditions = selectionsToConditions(localSelections)
    if (conditions.length === 0) return

    updateFilter(editingSavedFilter.id, {
      name: editingSavedFilter.name,
      description: editingSavedFilter.description || '',
      color: editingSavedFilter.color,
      conditions,
      operator: 'AND',
    })?.then?.(() => {
      clearTempFilter?.()
      onSavedFilterClick?.(editingSavedFilter.id)
      onFilterSaved?.(editingSavedFilter.name)
    })

    setSaveMenuAnchorEl(null)
    setFilterSheetOpen(false)
  }

  // ── display sheet helpers ────────────────────────────────────────────────────

  const filterActive = activeFilterId != null || tempConditionCount > 0
  const projectActive =
    selectedProject && selectedProject.id !== 'default' ? 1 : 0
  const assigneeActive = selectedAssigneeFilter !== 'anyone' ? 1 : 0
  const displayActive =
    selectedGroupBy !== 'default' ||
    viewMode !== 'default' ||
    projectActive > 0 ||
    assigneeActive > 0

  const groupByOptions = [
    { value: 'default', label: t('toolbar.smart') },
    { value: 'due_date', label: t('toolbar.dueDate') },
    { value: 'priority', label: t('toolbar.priority') },
    { value: 'labels', label: t('toolbar.labels') },
  ]

  const assigneeOptions = [
    { value: 'anyone', label: t('toolbar.everyone') },
    { value: 'assigned_to_me', label: t('toolbar.mine') },
    { value: 'available_for_me', label: t('toolbar.availableToMe') },
    { value: 'assigned_to_others', label: t('toolbar.others') },
  ]

  const viewOptions = [
    {
      value: 'default',
      label: t('toolbar.cards'),
      icon: <ViewAgenda sx={{ fontSize: 16 }} />,
    },
    {
      value: 'compact',
      label: t('toolbar.compact'),
      icon: <ViewComfy sx={{ fontSize: 16 }} />,
    },
    {
      value: 'calendar',
      label: t('toolbar.calendar'),
      icon: <CalendarMonth sx={{ fontSize: 16 }} />,
    },
  ]

  return (
    <>
      {/* ── Row 1: main toolbar ─────────────────────────────────────────────── */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          justifyContent: 'space-between',
        }}
      >
        {/* Search takes available space */}
        <SearchBar
          value={searchTerm}
          onChange={onSearchChange}
          onClose={onSearchClose}
          showKeyboardShortcuts={showKeyboardShortcuts}
          inputRef={searchInputRef}
        />

        {/* Filter button */}
        <Badge
          badgeContent={totalActiveCount || null}
          color='primary'
          size='sm'
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <IconButton
            variant={hasAnyActive ? 'solid' : 'outlined'}
            color={hasAnyActive ? 'primary' : 'neutral'}
            size='sm'
            sx={{ height: 32, width: 32, borderRadius: '50%' }}
            onClick={openFilterSheet}
            title={t('toolbar.filters')}
          >
            <FilterList />
          </IconButton>
        </Badge>

        {/* Project selector */}
        {!filterActive &&
          projects.filter(p => p.id !== 'default').length > 0 && (
            <ProjectSelector
              selectedProject={
                selectedProject?.name || t('toolbar.defaultProject')
              }
              onProjectSelect={onProjectSelect}
              showKeyboardShortcuts={showKeyboardShortcuts}
            />
          )}

        {/* Display button — View + Group combined */}
        <IconButton
          variant={displayActive ? 'solid' : 'outlined'}
          color={displayActive ? 'primary' : 'neutral'}
          size='sm'
          sx={{ height: 32, width: 32, borderRadius: '50%' }}
          onClick={() => setDisplaySheetOpen(true)}
          title={t('toolbar.viewAndGroup')}
        >
          {viewMode === 'calendar' ? (
            <CalendarMonth />
          ) : viewMode === 'compact' ? (
            <ViewModule />
          ) : (
            <ViewAgenda />
          )}
        </IconButton>

        {/* Multiselect */}
        <Box sx={{ position: 'relative', display: 'inline-flex' }}>
          <IconButton
            variant={isMultiSelectMode ? 'solid' : 'outlined'}
            color={isMultiSelectMode ? 'primary' : 'neutral'}
            size='sm'
            sx={{ height: 32, width: 32, borderRadius: '50%' }}
            onClick={onToggleMultiSelect}
            title={
              isMultiSelectMode
                ? t('toolbar.exitMultiSelect')
                : t('toolbar.multiSelect')
            }
          >
            {isMultiSelectMode ? <CheckBox /> : <CheckBoxOutlineBlank />}
          </IconButton>
          <KeyboardShortcutHint
            shortcut='S'
            show={showKeyboardShortcuts}
            sx={{ position: 'absolute', top: -8, right: -8, zIndex: 1000 }}
          />
        </Box>
      </Box>

      {/* ── Row 2: active filter chips ──────────────────────────────────────── */}
      {hasAnyActive && (
        <ActiveFilterChips
          chips={inlineChips}
          onOpen={openFilterSheet}
          onClearAll={() => {
            setLocalSelections(defaultSelections())
            onClearAllFilters?.()
          }}
          resultCount={resultCount}
          totalCount={totalCount}
          maxVisible={2}
          chipSize='md'
          clearButtonSize='sm'
          clearButtonSx={{ color: 'text.secondary' }}
        />
      )}

      {/* ── Unified Filter bottom sheet ─────────────────────────────────────── */}
      <BottomSheetModal
        open={filterSheetOpen}
        onClose={() => {
          setSaveMenuAnchorEl(null)
          setFilterSheetOpen(false)
        }}
        maxHeight='92vh'
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Tune sx={{ fontSize: 20 }} />
            {t('toolbar.filters')}

            {hasAnyActive && (
              <Chip size='sm' variant='solid' color='primary' sx={{ ml: 0.5 }}>
                {totalActiveCount}
              </Chip>
            )}
          </Box>
        }
        footer={
          savingFilter ? (
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                width: '100%',
                alignItems: 'center',
              }}
            >
              <Input
                size='sm'
                placeholder={t('toolbar.filterName')}
                value={saveFilterName}
                onChange={e => setSaveFilterName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSaveFilter()}
                autoFocus
                sx={{ flex: 1 }}
              />
              <Button
                size='sm'
                onClick={handleSaveFilter}
                disabled={!saveFilterName.trim()}
              >
                {t('toolbar.save')}
              </Button>
              <Button
                size='sm'
                variant='plain'
                color='neutral'
                onClick={() => setSavingFilter(false)}
              >
                {t('toolbar.cancel')}
              </Button>
            </Box>
          ) : (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Button
                variant='plain'
                color='danger'
                size='sm'
                disabled={!hasAnyActive && activeConditions.length === 0}
                onClick={() => {
                  setLocalSelections(defaultSelections())
                  setSaveMenuAnchorEl(null)
                  onClearAllFilters?.()
                  setFilterSheetOpen(false)
                }}
              >
                {t('toolbar.clearAll')}
              </Button>

              {activeConditions.length > 0 ? (
                <>
                  <ButtonGroup variant='solid' color='primary'>
                    <Button
                      onClick={() => {
                        setSaveMenuAnchorEl(null)
                        setFilterSheetOpen(false)
                      }}
                      sx={{ minWidth: 140 }}
                    >
                      {resultCount != null
                        ? t('toolbar.showCount', { count: resultCount })
                        : t('toolbar.done')}
                    </Button>
                    <IconButton
                      ref={saveMenuRef}
                      onClick={e => setSaveMenuAnchorEl(e.currentTarget)}
                    >
                      <ArrowDropDown />
                    </IconButton>
                  </ButtonGroup>

                  <Menu
                    anchorEl={saveMenuAnchorEl}
                    open={Boolean(saveMenuAnchorEl)}
                    onClose={() => setSaveMenuAnchorEl(null)}
                    placement='top-end'
                    sx={{ zIndex: Z_INDEX.MODAL_CONTENT + 10 }}
                  >
                    <MenuItem
                      onClick={handleUpdateFilter}
                      disabled={!editingSavedFilter}
                    >
                      <Save sx={{ fontSize: 16, mr: 1 }} />
                      {t('toolbar.saveFilter')}
                    </MenuItem>
                    <MenuItem
                      onClick={() => {
                        setSaveMenuAnchorEl(null)
                        setSaveFilterName(
                          editingSavedFilter
                            ? t('toolbar.copyName', {
                                name: editingSavedFilter.name,
                              })
                            : '',
                        )
                        setSavingFilter(true)
                      }}
                    >
                      <Save sx={{ fontSize: 16, mr: 1 }} />
                      {t('toolbar.saveNewFilter')}
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <Button
                  variant='solid'
                  color='primary'
                  onClick={() => {
                    setSaveMenuAnchorEl(null)
                    setFilterSheetOpen(false)
                  }}
                  sx={{ minWidth: 140 }}
                >
                  {t('toolbar.done')}
                </Button>
              )}
            </Box>
          )
        }
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {/* Full advanced filter content */}
          <FilterBuilderContent
            selections={localSelections}
            onSelectionsChange={handleSelectionsChange}
            members={members}
            labels={labels}
            projects={projects}
          />

          {/* Saved filters section */}
          {savedFilters.length > 0 && (
            <>
              <Divider sx={{ my: 2.5 }} />
              <Typography level='title-sm' fontWeight={600} sx={{ mb: 1.5 }}>
                {t('toolbar.savedFilters')}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {savedFilters.map(filter => {
                  const isActive = activeFilterId === filter.id
                  return (
                    <Chip
                      key={filter.id}
                      variant={isActive ? 'solid' : 'soft'}
                      color='neutral'
                      startDecorator={
                        isActive ? (
                          <Check sx={{ fontSize: 14 }} />
                        ) : (
                          <Chip size='sm' variant='plain' color='neutral'>
                            {filter.count ?? 0}
                          </Chip>
                        )
                      }
                      onClick={() => {
                        onSavedFilterClick?.(filter.id)
                        if (!isActive) setFilterSheetOpen(false)
                      }}
                      sx={{
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        userSelect: 'none',
                        '&:hover': { opacity: 0.85 },
                        ...(filter.color && !isActive
                          ? { borderColor: filter.color }
                          : {}),
                      }}
                    >
                      {filter.name}
                    </Chip>
                  )
                })}
              </Box>
            </>
          )}
        </Box>
      </BottomSheetModal>

      {/* ── Display bottom sheet (View + Group + Assignee + Project) ──────────── */}
      <BottomSheetModal
        open={displaySheetOpen}
        onClose={() => setDisplaySheetOpen(false)}
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ViewAgenda sx={{ fontSize: 20 }} />
            {t('toolbar.display')}
          </Box>
        }
        footer={
          <Button
            onClick={() => setDisplaySheetOpen(false)}
            sx={{ minWidth: 140 }}
          >
            {t('toolbar.done')}
          </Button>
        }
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {/* View section */}
          <SectionHeader label={t('toolbar.view')} />
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {viewOptions.map(opt => (
              <Chip
                key={opt.value}
                variant={viewMode === opt.value ? 'solid' : 'soft'}
                color={viewMode === opt.value ? 'primary' : 'neutral'}
                startDecorator={
                  viewMode === opt.value ? (
                    <Check sx={{ fontSize: 14 }} />
                  ) : (
                    opt.icon
                  )
                }
                onClick={() => onToggleViewMode?.(opt.value)}
                sx={{
                  py: 0.64,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  userSelect: 'none',
                  '&:hover': { opacity: 0.85 },
                }}
              >
                {opt.label}
              </Chip>
            ))}
          </Box>

          <Divider sx={{ my: 2.5 }} />

          {/* Group by section */}
          <SectionHeader
            icon={<Sort />}
            label={t('toolbar.groupBy')}
            badge={
              selectedGroupBy !== 'default'
                ? groupByOptions.find(o => o.value === selectedGroupBy)?.label
                : null
            }
          />
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {groupByOptions.map(opt => (
              <Chip
                key={opt.value}
                variant={selectedGroupBy === opt.value ? 'solid' : 'soft'}
                color={selectedGroupBy === opt.value ? 'primary' : 'neutral'}
                onClick={() => onGroupBySelect?.(opt.value)}
                sx={{
                  py: 0.64,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  userSelect: 'none',
                  '&:hover': { opacity: 0.85 },
                }}
              >
                {opt.label}
              </Chip>
            ))}
          </Box>

          {/* Show tasks for section */}
          <Divider sx={{ my: 2.5 }} />
          <SectionHeader
            icon={<FilterList />}
            label={t('toolbar.showTasksFor')}
            badge={
              selectedAssigneeFilter !== 'anyone'
                ? assigneeOptions.find(o => o.value === selectedAssigneeFilter)
                    ?.label
                : null
            }
          />
          <OptionChips
            options={assigneeOptions}
            selected={selectedAssigneeFilter}
            multi={false}
            onToggle={v => onAssigneeFilterChange?.(v)}
          />
        </Box>
      </BottomSheetModal>
    </>
  )
}

export default ChoreToolbar
