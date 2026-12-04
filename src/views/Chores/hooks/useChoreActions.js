import { translate } from '../../../i18n/translate'
import { useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import {
  useArchiveChore,
  useUnArchiveChore,
} from '../../../queries/ChoreQueries'
import { usePauseChore, useStartChore } from '../../../queries/TimeQueries'
import { commandQueue, CommandType } from '../../../utils/CommandQueue'
import {
  ApproveChore,
  DeleteChore,
  MarkChoreComplete,
  NudgeChore,
  RejectChore,
  SaveChore,
  SkipChore,
  UndoChoreAction,
  UpdateChoreAssignee,
  UpdateDueDate,
} from '../../../utils/Fetcher'
import { offlineDB } from '../../../utils/OfflineDB'
import { getNudgeErrorKey } from '../../../utils/NudgeErrors'
import { isOfflineFeatureEnabled } from '../../../utils/OfflineFeatureToggle'

// Effectively "can this action be queued offline?" — requires the offline
// feature, otherwise there is no command queue to replay it later.
const isNetworkError = err =>
  isOfflineFeatureEnabled() &&
  err instanceof TypeError &&
  err.message === 'Failed to fetch'
export const useChoreActions = ({
  chores,
  filteredChores,
  setChores,
  setFilteredChores,
  userProfile,
  impersonatedUser,
  showSuccess,
  showError,
  showWarning,
  showUndo,
  refetchChores,
  setConfirmModelConfig,
  openModal,
  closeModal,
  modalChore,
  getSelectedChoresData,
  clearSelection,
}) => {
  const queryClient = useQueryClient()
  const archiveChore = useArchiveChore()
  const unarchiveChore = useUnArchiveChore()
  const startChore = useStartChore()
  const pauseChore = usePauseChore()
  const updateChoreInState = useCallback(
    (updatedChore, event, { skipInvalidation = false } = {}) => {
      let newChores = chores.map(c =>
        c.id === updatedChore.id ? updatedChore : c,
      )
      let newFilteredChores = filteredChores.map(c =>
        c.id === updatedChore.id ? updatedChore : c,
      )
      if (
        event === 'archive' ||
        (event === 'completed' && updatedChore.frequencyType === 'once') ||
        updatedChore.frequencyType === 'trigger'
      ) {
        newChores = newChores.filter(c => c.id !== updatedChore.id)
        newFilteredChores = newFilteredChores.filter(
          c => c.id !== updatedChore.id,
        )
      }
      setChores(newChores)
      setFilteredChores(newFilteredChores)
      if (!skipInvalidation) {
        queryClient.invalidateQueries(['chores'])
      }
      const undoableActions = {
        completed: translate('taskCompleted'),
        approved: translate('taskApproved'),
        rejected: translate('taskRejected'),
        skipped: translate('taskSkipped'),
      }
      if (undoableActions[event]) {
        showSuccess({
          message: undoableActions[event],
          undoAction: async () => {
            try {
              const undoResponse = await UndoChoreAction(updatedChore.id)
              if (undoResponse.ok) {
                queryClient.invalidateQueries(['chores'])
                const undoMessages = {
                  completed: translate('taskCompletionHasBeenUndone'),
                  approved: translate('taskApprovalHasBeenUndone'),
                  rejected: translate('taskRejectionHasBeenUndone'),
                  skipped: translate('taskSkipHasBeenUndone'),
                }
                showUndo({
                  title: translate('undoSuccessful'),
                  message: undoMessages[event],
                })
              } else {
                throw new Error(translate('failedToUndo'))
              }
            } catch (error) {
              showError({
                title: translate('undoFailed'),
                message: translate('unableToUndoTheActionPleaseTryAgain'),
              })
            }
          },
        })
        return
      }
      const notifications = {
        rescheduled: {
          type: 'success',
          title: translate('taskRescheduled'),
          message: translate('theTaskDueDateHasBeenUpdatedSuccessfully'),
        },
        'due-date-removed': {
          type: 'success',
          title: translate('taskUnplanned'),
          message: translate('theTaskIsNowUnplannedAndHasNoDue'),
        },
        unarchive: {
          type: 'success',
          title: translate('taskRestored'),
          message: translate('theTaskHasBeenRestoredAndIsNowActive'),
        },
        archive: {
          type: 'success',
          title: translate('taskArchived'),
          message: translate('theTaskHasBeenArchivedAndHiddenFromThe'),
        },
        started: {
          type: 'success',
          title: translate('taskStarted'),
          message: translate('theTaskHasBeenMarkedAsStarted'),
        },
        paused: {
          type: 'warning',
          title: translate('taskPaused'),
          message: translate('theTaskHasBeenPaused'),
        },
        deleted: {
          type: 'success',
          title: translate('taskDeleted'),
          message: translate('theTaskHasBeenDeleted'),
        },
      }
      const notification = notifications[event]
      if (notification) {
        const notifyFn =
          notification.type === 'warning' ? showWarning : showSuccess
        notifyFn({
          title: notification.title,
          message: notification.message,
        })
      }
    },
    [
      chores,
      filteredChores,
      setChores,
      setFilteredChores,
      queryClient,
      showSuccess,
      showError,
      showWarning,
      showUndo,
    ],
  )
  const handleChoreAction = useCallback(
    async (action, chore, extraData = {}) => {
      switch (action) {
        case 'complete':
          try {
            const response = await MarkChoreComplete(
              chore.id,
              impersonatedUser
                ? {
                    completedBy: impersonatedUser.userId,
                  }
                : null,
              null,
              null,
            )
            if (response.ok) {
              // Online: hide the chore and show undo
              setChores(prev => prev.filter(c => c.id !== chore.id))
              setFilteredChores(prev => prev.filter(c => c.id !== chore.id))
              queryClient.setQueriesData(
                {
                  queryKey: ['chores'],
                },
                oldData => {
                  if (!oldData || !oldData.res) return oldData
                  return {
                    ...oldData,
                    res: oldData.res.filter(c => c.id !== chore.id),
                  }
                },
              )
              showSuccess({
                message: translate('taskCompleted'),
                undoAction: async () => {
                  try {
                    const undoResponse = await UndoChoreAction(chore.id)
                    if (undoResponse.ok) {
                      queryClient.invalidateQueries(['chores'])
                      showUndo({
                        title: translate('undoSuccessful'),
                        message: translate('taskCompletionHasBeenUndone'),
                      })
                    } else throw new Error(translate('failedToUndo'))
                  } catch {
                    showError({
                      title: translate('undoFailed'),
                      message: translate('unableToUndoTheActionPleaseTryAgain'),
                    })
                  }
                },
              })
              queryClient.invalidateQueries(['chores'])
            } else {
              refetchChores()
            }
          } catch (error) {
            if (isNetworkError(error)) {
              // Offline — queue and show pending badge on the chore (don't hide it)
              const cmdId = await commandQueue.enqueue(
                CommandType.COMPLETE_CHORE,
                chore.id,
                {
                  id: chore.id,
                  body: impersonatedUser
                    ? {
                        completedBy: impersonatedUser.userId,
                      }
                    : null,
                  completedDate: null,
                  performer: null,
                },
              )
              await offlineDB.savePendingHistory({
                id: -Date.now(),
                choreId: chore.id,
                completedBy: impersonatedUser?.userId || userProfile?.id || 0,
                performedAt: new Date().toISOString(),
                dueDate: chore.nextDueDate || null,
                notes: null,
                status: 1,
                points: chore.points || 0,
                pending: true,
              })
              queryClient.invalidateQueries({
                queryKey: ['pendingCommands'],
              })
              showSuccess({
                title: translate('taskCompletionPending'),
                message: translate(
                  'youReOfflineCompletionWillSyncWhenBackOnline',
                ),
                undoAction: async () => {
                  await commandQueue.cancel(cmdId)
                  queryClient.invalidateQueries({
                    queryKey: ['pendingCommands'],
                  })
                },
              })
            } else {
              showError({
                title: translate('failedToComplete'),
                message: error?.message || translate('unableToCompleteChore'),
              })
            }
          }
          break
        case 'start': {
          const startedChore = {
            ...chore,
            status: 1,
          }
          try {
            await startChore.mutateAsync(chore.id)
            queryClient.cancelQueries(['chores'])
            queryClient.setQueryData(['chores', false], oldData => {
              if (!oldData?.res) return oldData
              return {
                ...oldData,
                res: oldData.res.map(c =>
                  c.id === chore.id ? startedChore : c,
                ),
              }
            })
            updateChoreInState(startedChore, 'started', {
              skipInvalidation: true,
            })
          } catch (error) {
            if (isNetworkError(error)) {
              const previousStatus = chore.status
              const cmdId = await commandQueue.enqueue(
                CommandType.START_CHORE,
                chore.id,
                {
                  id: chore.id,
                },
              )
              updateChoreInState(startedChore, 'started', {
                skipInvalidation: true,
              })
              queryClient.invalidateQueries({
                queryKey: ['pendingCommands'],
              })
              showSuccess({
                message: translate('youReOfflineStartWillSyncWhenBackOnline'),
                undoAction: async () => {
                  await commandQueue.cancel(cmdId)
                  queryClient.invalidateQueries({
                    queryKey: ['pendingCommands'],
                  })
                  updateChoreInState(
                    {
                      ...chore,
                      status: previousStatus,
                    },
                    previousStatus === 2 ? 'paused' : 'started',
                    {
                      skipInvalidation: true,
                    },
                  )
                },
              })
            } else {
              showError({
                title: translate('failedToStart'),
                message: error?.message || translate('unableToStartChore'),
              })
            }
          }
          break
        }
        case 'pause': {
          const pausedChore = {
            ...chore,
            status: 2,
          }
          try {
            await pauseChore.mutateAsync(chore.id)
            queryClient.cancelQueries(['chores'])
            queryClient.setQueryData(['chores', false], oldData => {
              if (!oldData?.res) return oldData
              return {
                ...oldData,
                res: oldData.res.map(c =>
                  c.id === chore.id ? pausedChore : c,
                ),
              }
            })
            updateChoreInState(pausedChore, 'paused', {
              skipInvalidation: true,
            })
          } catch (error) {
            if (isNetworkError(error)) {
              const previousStatus = chore.status
              const cmdId = await commandQueue.enqueue(
                CommandType.PAUSE_CHORE,
                chore.id,
                {
                  id: chore.id,
                },
              )
              updateChoreInState(pausedChore, 'paused', {
                skipInvalidation: true,
              })
              queryClient.invalidateQueries({
                queryKey: ['pendingCommands'],
              })
              showSuccess({
                message: translate('youReOfflinePauseWillSyncWhenBackOnline'),
                undoAction: async () => {
                  await commandQueue.cancel(cmdId)
                  queryClient.invalidateQueries({
                    queryKey: ['pendingCommands'],
                  })
                  updateChoreInState(
                    {
                      ...chore,
                      status: previousStatus,
                    },
                    previousStatus === 2 ? 'paused' : 'started',
                    {
                      skipInvalidation: true,
                    },
                  )
                },
              })
            } else {
              showError({
                title: translate('failedToPause'),
                message: error?.message || translate('unableToPauseChore'),
              })
            }
          }
          break
        }
        case 'approve':
          try {
            const response = await ApproveChore(chore.id)
            if (response.ok) {
              const data = await response.json()
              updateChoreInState(data.res, 'approved')
            }
          } catch (error) {
            showError({
              title: translate('failedToApprove'),
              message: error.message || translate('unableToApproveChore'),
            })
          }
          break
        case 'reject':
          try {
            const response = await RejectChore(chore.id)
            if (response.ok) {
              const data = await response.json()
              updateChoreInState(data.res, 'rejected')
            }
          } catch (error) {
            showError({
              title: translate('failedToReject'),
              message: error.message || translate('unableToRejectChore'),
            })
          }
          break
        case 'delete':
          setConfirmModelConfig({
            isOpen: true,
            title: translate('deleteChore'),
            confirmText: translate('delete'),
            cancelText: translate('cancel'),
            message: translate('areYouSureYouWantToDeleteThisChore'),
            onClose: async isConfirmed => {
              if (isConfirmed === true) {
                try {
                  const response = await DeleteChore(chore.id)
                  if (response.ok) {
                    const newChores = chores.filter(c => c.id !== chore.id)
                    const newFilteredChores = filteredChores.filter(
                      c => c.id !== chore.id,
                    )
                    setChores(newChores)
                    setFilteredChores(newFilteredChores)
                    queryClient.invalidateQueries(['chores'])
                    showSuccess({
                      title: translate('taskDeleted'),
                      message: translate('theTaskHasBeenDeletedSuccessfully'),
                    })
                  }
                } catch (error) {
                  if (isNetworkError(error)) {
                    const cmdId = await commandQueue.enqueue(
                      CommandType.DELETE_CHORE,
                      chore.id,
                      {
                        id: chore.id,
                      },
                    )
                    setChores(prev => prev.filter(c => c.id !== chore.id))
                    setFilteredChores(prev =>
                      prev.filter(c => c.id !== chore.id),
                    )
                    queryClient.invalidateQueries({
                      queryKey: ['pendingCommands'],
                    })
                    showSuccess({
                      message: translate(
                        'youReOfflineDeletionWillSyncWhenBackOnline',
                      ),
                      undoAction: async () => {
                        await commandQueue.cancel(cmdId)
                        queryClient.invalidateQueries({
                          queryKey: ['pendingCommands'],
                        })
                        setChores(prev => [...prev, chore])
                        setFilteredChores(prev => [...prev, chore])
                      },
                    })
                  } else {
                    showError({
                      title: translate('failedToDelete'),
                      message:
                        error?.message || translate('unableToDeleteChore'),
                    })
                  }
                }
              }
              setConfirmModelConfig({})
            },
          })
          break
        case 'archive':
          try {
            await new Promise((resolve, reject) => {
              archiveChore.mutate(chore.id, {
                onSuccess: data => {
                  updateChoreInState(chore, 'archive')
                  resolve(data)
                },
                onError: async error => {
                  if (isNetworkError(error)) {
                    const cmdId = await commandQueue.enqueue(
                      CommandType.ARCHIVE_CHORE,
                      chore.id,
                      {
                        id: chore.id,
                      },
                    )
                    await offlineDB.saveChores([
                      {
                        ...chore,
                        isActive: false,
                        _pending: 'archive',
                      },
                    ])
                    setChores(prev => prev.filter(c => c.id !== chore.id))
                    setFilteredChores(prev =>
                      prev.filter(c => c.id !== chore.id),
                    )
                    queryClient.invalidateQueries({
                      queryKey: ['pendingCommands'],
                    })
                    showSuccess({
                      message: translate(
                        'youReOfflineArchiveWillSyncWhenBackOnline',
                      ),
                      undoAction: async () => {
                        await commandQueue.cancel(cmdId)
                        await offlineDB.saveChores([
                          {
                            ...chore,
                            isActive: true,
                          },
                        ])
                        queryClient.invalidateQueries({
                          queryKey: ['pendingCommands'],
                        })
                        setChores(prev => [...prev, chore])
                        setFilteredChores(prev => [...prev, chore])
                      },
                    })
                    resolve()
                  } else {
                    showError({
                      title: translate('failedToArchive'),
                      message:
                        error.message || translate('unableToArchiveChore'),
                    })
                    reject(error)
                  }
                },
              })
            })
          } catch (error) {
            // The mutation callback above already reports or queues this failure.
          }
          break
        case 'unarchive':
          try {
            await new Promise((resolve, reject) => {
              unarchiveChore.mutate(chore.id, {
                onSuccess: data => {
                  updateChoreInState(
                    {
                      ...chore,
                      isActive: true,
                    },
                    'unarchive',
                  )
                  resolve(data)
                },
                onError: async error => {
                  if (isNetworkError(error)) {
                    const cmdId = await commandQueue.enqueue(
                      CommandType.UNARCHIVE_CHORE,
                      chore.id,
                      {
                        id: chore.id,
                      },
                    )
                    await offlineDB.saveChores([
                      {
                        ...chore,
                        isActive: true,
                        _pending: 'unarchive',
                      },
                    ])
                    queryClient.invalidateQueries({
                      queryKey: ['pendingCommands'],
                    })
                    showSuccess({
                      message: translate(
                        'youReOfflineRestoreWillSyncWhenBackOnline',
                      ),
                      undoAction: async () => {
                        await commandQueue.cancel(cmdId)
                        await offlineDB.saveChores([
                          {
                            ...chore,
                            isActive: false,
                          },
                        ])
                        queryClient.invalidateQueries({
                          queryKey: ['pendingCommands'],
                        })
                      },
                    })
                    resolve()
                  } else {
                    showError({
                      title: translate('failedToRestore'),
                      message:
                        error.message || translate('unableToRestoreChore'),
                    })
                    reject(error)
                  }
                },
              })
            })
          } catch (error) {
            // The mutation callback above already reports or queues this failure.
          }
          break
        case 'skip':
          try {
            const response = await SkipChore(chore.id)
            if (response.ok) {
              // Online: update in place (chore gets new due date)
              const data = await response.json()
              updateChoreInState(data.res, 'skipped')
            } else {
              refetchChores()
            }
          } catch (error) {
            if (isNetworkError(error)) {
              // Offline — queue and show pending badge on the chore
              const cmdId = await commandQueue.enqueue(
                CommandType.SKIP_CHORE,
                chore.id,
                {
                  id: chore.id,
                },
              )
              queryClient.invalidateQueries({
                queryKey: ['pendingCommands'],
              })
              showSuccess({
                message: translate('youReOfflineSkipWillSyncWhenBackOnline'),
                undoAction: async () => {
                  await commandQueue.cancel(cmdId)
                  queryClient.invalidateQueries({
                    queryKey: ['pendingCommands'],
                  })
                },
              })
            } else {
              showError({
                title: translate('failedToSkip'),
                message: error?.message || translate('unableToSkipChore'),
              })
            }
          }
          break
        case 'changeDueDate':
          if (extraData && 'date' in extraData) {
            try {
              const response = await UpdateDueDate(chore.id, extraData.date)
              if (response.ok) {
                chore.nextDueDate = extraData.date
                const eventType =
                  extraData.date === null ? 'due-date-removed' : 'rescheduled'
                updateChoreInState(chore, eventType)
              }
            } catch (error) {
              if (isNetworkError(error)) {
                const oldDueDate = chore.nextDueDate
                const cmdId = await commandQueue.enqueue(
                  CommandType.RESCHEDULE_CHORE,
                  chore.id,
                  {
                    id: chore.id,
                    dueDate: extraData.date,
                  },
                )
                const eventType =
                  extraData.date === null ? 'due-date-removed' : 'rescheduled'
                updateChoreInState(
                  {
                    ...chore,
                    nextDueDate: extraData.date,
                  },
                  eventType,
                )
                queryClient.invalidateQueries({
                  queryKey: ['pendingCommands'],
                })
                showSuccess({
                  message: translate(
                    'youReOfflineRescheduleWillSyncWhenBackOnline',
                  ),
                  undoAction: async () => {
                    await commandQueue.cancel(cmdId)
                    queryClient.invalidateQueries({
                      queryKey: ['pendingCommands'],
                    })
                    const undoEventType =
                      oldDueDate === null ? 'due-date-removed' : 'rescheduled'
                    updateChoreInState(
                      {
                        ...chore,
                        nextDueDate: oldDueDate,
                      },
                      undoEventType,
                    )
                  },
                })
              } else {
                showError({
                  title:
                    extraData.date === null
                      ? translate('failedToRemoveDueDate')
                      : translate('failedToReschedule'),
                  message: error.message || translate('unableToUpdateDueDate'),
                })
              }
            }
          } else {
            openModal(action, chore, extraData)
          }
          break
        case 'moveToProject': {
          const project = extraData?.project
          const projectId = project?.id === null ? null : project?.id
          const updatedChore = {
            ...chore,
            projectId,
          }
          try {
            const response = await SaveChore(updatedChore)
            if (response.ok) {
              updateChoreInState(updatedChore, 'moved-to-project')
              showSuccess({
                title: translate('taskMoved'),
                message: translate('taskMovedTo', {
                  value1: project?.name || translate('defaultProject'),
                }),
              })
            }
          } catch (error) {
            showError({
              title: translate('failedToMoveTask'),
              message: error?.message || translate('unableToMoveTaskToProject'),
            })
          }
          break
        }
        case 'completeWithNote':
        case 'completeWithPastDate':
        case 'changeAssignee':
        case 'writeNFC':
        case 'nudge':
          openModal(action, chore, extraData)
          break
        default:
          console.warn('Unknown action:', action)
      }
    },
    [
      impersonatedUser,
      chores,
      filteredChores,
      setChores,
      setFilteredChores,
      updateChoreInState,
      showError,
      showSuccess,
      setConfirmModelConfig,
      openModal,
      archiveChore,
      unarchiveChore,
      startChore,
      pauseChore,
    ],
  )
  const handleChangeDueDate = useCallback(
    async newDate => {
      if (!modalChore) return
      closeModal()
      try {
        const response = await UpdateDueDate(modalChore.id, newDate)
        if (response.ok) {
          updateChoreInState(
            {
              ...modalChore,
              nextDueDate: newDate,
            },
            'rescheduled',
          )
        }
      } catch (error) {
        if (isNetworkError(error)) {
          const oldDueDate = modalChore.nextDueDate
          const cmdId = await commandQueue.enqueue(
            CommandType.RESCHEDULE_CHORE,
            modalChore.id,
            {
              id: modalChore.id,
              dueDate: newDate,
            },
          )
          updateChoreInState(
            {
              ...modalChore,
              nextDueDate: newDate,
            },
            'rescheduled',
          )
          queryClient.invalidateQueries({
            queryKey: ['pendingCommands'],
          })
          showSuccess({
            message: translate('youReOfflineRescheduleWillSyncWhenBackOnline'),
            undoAction: async () => {
              await commandQueue.cancel(cmdId)
              queryClient.invalidateQueries({
                queryKey: ['pendingCommands'],
              })
              updateChoreInState(
                {
                  ...modalChore,
                  nextDueDate: oldDueDate,
                },
                'rescheduled',
              )
            },
          })
        } else {
          showError({
            title: translate('failedToReschedule'),
            message: error.message || translate('unableToUpdateDueDate'),
          })
        }
      }
    },
    [
      modalChore,
      updateChoreInState,
      closeModal,
      showSuccess,
      showError,
      queryClient,
    ],
  )
  const handleCompleteWithPastDate = useCallback(
    newDate => {
      if (!modalChore) return
      MarkChoreComplete(
        modalChore.id,
        impersonatedUser
          ? {
              completedBy: impersonatedUser.userId,
            }
          : null,
        new Date(newDate).toISOString(),
        null,
      ).then(response => {
        if (response.ok) {
          response.json().then(data => {
            const newChore = data.res
            updateChoreInState(newChore, 'completed')
          })
        }
      })
      closeModal()
    },
    [modalChore, impersonatedUser, updateChoreInState, closeModal],
  )
  const handleAssigneeChange = useCallback(
    assigneeId => {
      if (!modalChore) return
      UpdateChoreAssignee(modalChore.id, assigneeId).then(response => {
        if (response.ok) {
          response.json().then(data => {
            const newChore = data.res
            updateChoreInState(newChore, 'assigned')
          })
        }
      })
      closeModal()
    },
    [modalChore, updateChoreInState, closeModal],
  )
  const handleCompleteWithNote = useCallback(
    note => {
      if (!modalChore) return
      MarkChoreComplete(
        modalChore.id,
        impersonatedUser
          ? {
              note,
              completedBy: impersonatedUser.userId,
            }
          : {
              note,
            },
        null,
        null,
      ).then(response => {
        if (response.ok) {
          response.json().then(data => {
            const newChore = data.res
            updateChoreInState(newChore, 'completed')
          })
        }
      })
      closeModal()
    },
    [modalChore, impersonatedUser, updateChoreInState, closeModal],
  )
  const handleNudge = useCallback(
    async ({ choreId, message, notifyAllAssignees, delivery }) => {
      try {
        const response = await NudgeChore(choreId, {
          message,
          notifyAllAssignees,
          delivery,
        })
        const data = await response.json().catch(() => ({}))
        if (!response.ok) {
          throw new Error(translate(getNudgeErrorKey(data.error)))
        }
        if (data.warnings?.length) {
          showWarning({ message: translate('nudgeErrors.deliveryFailed') })
        } else {
          showSuccess({
            title: translate('nudgeSent'),
            message:
              data.channel === 'telegram'
                ? translate('telegramNudge.sent', { count: data.sent })
                : data.message || translate('nudgeSentSuccessfully'),
          })
        }
        closeModal()
      } catch (error) {
        showError({
          title: translate('failedToSendNudge_556e27'),
          message: error.message || translate('unableToSendNudgeAtThisTime'),
        })
      }
    },
    [showSuccess, showWarning, showError, closeModal],
  )
  const handleBulkComplete = useCallback(async () => {
    const selectedData = getSelectedChoresData(chores)
    if (selectedData.length === 0) return
    setConfirmModelConfig({
      isOpen: true,
      title: translate('completeTasks'),
      confirmText: translate('complete'),
      cancelText: translate('cancel'),
      message: translate('markTaskAsCompleted', {
        value1: selectedData.length,
        count: selectedData.length,
      }),
      onClose: async isConfirmed => {
        if (isConfirmed === true) {
          try {
            const completedTasks = []
            const failedTasks = []
            for (const chore of selectedData) {
              try {
                await MarkChoreComplete(
                  chore.id,
                  impersonatedUser
                    ? {
                        completedBy: impersonatedUser.userId,
                      }
                    : null,
                  null,
                  null,
                )
                completedTasks.push(chore)
              } catch (error) {
                failedTasks.push(chore)
              }
            }
            if (completedTasks.length > 0) {
              showSuccess({
                title: translate('tasksCompleted'),
                message: translate('successfullyCompletedTask', {
                  value1: completedTasks.length,
                  count: completedTasks.length,
                }),
              })
            }
            if (failedTasks.length > 0) {
              showError({
                title: translate('someTasksFailed'),
                message: translate('taskCouldNotBeCompleted', {
                  value1: failedTasks.length,
                  count: failedTasks.length,
                }),
              })
            }
            refetchChores()
            clearSelection()
          } catch (error) {
            showError({
              title: translate('bulkCompleteFailed'),
              message: translate('anUnexpectedErrorOccurredPleaseTryAgain'),
            })
          }
        }
        setConfirmModelConfig({})
      },
    })
  }, [
    getSelectedChoresData,
    impersonatedUser,
    showSuccess,
    showError,
    refetchChores,
    clearSelection,
    setConfirmModelConfig,
  ])
  const handleBulkArchive = useCallback(async () => {
    const selectedData = getSelectedChoresData(chores)
    if (selectedData.length === 0) return
    setConfirmModelConfig({
      isOpen: true,
      title: translate('archiveTasks'),
      confirmText: translate('archive'),
      cancelText: translate('cancel'),
      message: translate('archiveTask', {
        value1: selectedData.length,
        count: selectedData.length,
      }),
      onClose: async isConfirmed => {
        if (isConfirmed === true) {
          try {
            const archivedTasks = []
            const failedTasks = []
            for (const chore of selectedData) {
              try {
                await new Promise((resolve, reject) => {
                  archiveChore.mutate(chore.id, {
                    onSuccess: data => {
                      archivedTasks.push(data)
                      setChores(prev => prev.filter(c => c.id !== chore.id))
                      setFilteredChores(prev =>
                        prev.filter(c => c.id !== chore.id),
                      )
                      resolve(data)
                    },
                    onError: error => {
                      failedTasks.push(chore)
                      reject(error)
                    },
                  })
                })
              } catch (error) {
                // Continue the batch; onError has already recorded this task.
              }
            }
            if (archivedTasks.length > 0) {
              showSuccess({
                title: translate('tasksArchived'),
                message: translate('successfullyArchivedTask', {
                  value1: archivedTasks.length,
                  count: archivedTasks.length,
                }),
              })
            }
            if (failedTasks.length > 0) {
              showError({
                title: translate('someTasksFailed'),
                message: translate('taskCouldNotBeArchived', {
                  value1: failedTasks.length,
                  count: failedTasks.length,
                }),
              })
            }
            refetchChores()
            clearSelection()
          } catch (error) {
            showError({
              title: translate('bulkArchiveFailed'),
              message: translate('anUnexpectedErrorOccurredPleaseTryAgain'),
            })
          }
        }
        setConfirmModelConfig({})
      },
    })
  }, [
    getSelectedChoresData,
    archiveChore,
    setChores,
    setFilteredChores,
    showSuccess,
    showError,
    refetchChores,
    clearSelection,
    setConfirmModelConfig,
  ])
  const handleBulkDelete = useCallback(async () => {
    const selectedData = getSelectedChoresData(chores)
    if (selectedData.length === 0) return
    setConfirmModelConfig({
      isOpen: true,
      title: translate('deleteTasks'),
      confirmText: translate('delete'),
      cancelText: translate('cancel'),
      message: translate('deleteTaskThisActionCannotBeUndone', {
        value1: selectedData.length,
        count: selectedData.length,
      }),
      onClose: async isConfirmed => {
        if (isConfirmed === true) {
          try {
            const deletedTasks = []
            const failedTasks = []
            for (const chore of selectedData) {
              try {
                await DeleteChore(chore.id)
                deletedTasks.push(chore)
              } catch (error) {
                failedTasks.push(chore)
              }
            }
            if (deletedTasks.length > 0) {
              showSuccess({
                title: translate('tasksDeleted'),
                message: translate('successfullyDeletedTask', {
                  value1: deletedTasks.length,
                  count: deletedTasks.length,
                }),
              })
              const deletedIds = new Set(deletedTasks.map(c => c.id))
              const newChores = chores.filter(c => !deletedIds.has(c.id))
              const newFilteredChores = filteredChores.filter(
                c => !deletedIds.has(c.id),
              )
              setChores(newChores)
              setFilteredChores(newFilteredChores)
            }
            if (failedTasks.length > 0) {
              showError({
                title: translate('someTasksFailed'),
                message: translate('taskCouldNotBeDeleted', {
                  value1: failedTasks.length,
                  count: failedTasks.length,
                }),
              })
            }
            refetchChores()
            clearSelection()
          } catch (error) {
            showError({
              title: translate('bulkDeleteFailed'),
              message: translate('anUnexpectedErrorOccurredPleaseTryAgain'),
            })
          }
        }
        setConfirmModelConfig({})
      },
    })
  }, [
    getSelectedChoresData,
    chores,
    filteredChores,
    setChores,
    setFilteredChores,
    showSuccess,
    showError,
    refetchChores,
    clearSelection,
    setConfirmModelConfig,
  ])
  const handleBulkSkip = useCallback(async () => {
    const selectedData = getSelectedChoresData(chores)
    if (selectedData.length === 0) return
    setConfirmModelConfig({
      isOpen: true,
      title: translate('skipTasks'),
      confirmText: translate('skip'),
      cancelText: translate('cancel'),
      message: translate('skipTaskToNextDueDate', {
        value1: selectedData.length,
        count: selectedData.length,
      }),
      onClose: async isConfirmed => {
        if (isConfirmed === true) {
          try {
            const skippedTasks = []
            const failedTasks = []
            for (const chore of selectedData) {
              try {
                await SkipChore(chore.id)
                skippedTasks.push(chore)
              } catch (error) {
                failedTasks.push(chore)
              }
            }
            if (skippedTasks.length > 0) {
              showSuccess({
                title: translate('tasksSkipped'),
                message: translate('successfullySkippedTask', {
                  value1: skippedTasks.length,
                  count: skippedTasks.length,
                }),
                undoAction: async () => {
                  try {
                    for (const chore of skippedTasks) {
                      await UndoChoreAction(chore.id)
                    }
                    queryClient.invalidateQueries(['chores'])
                    showUndo({
                      title: translate('undoSuccessful'),
                      message: translate('undoSkipForTask', {
                        value1: skippedTasks.length,
                        count: skippedTasks.length,
                      }),
                    })
                  } catch (error) {
                    showError({
                      title: translate('undoFailed'),
                      message: translate('unableToUndoTheActionPleaseTryAgain'),
                    })
                  }
                },
              })
            }
            if (failedTasks.length > 0) {
              showError({
                title: translate('someTasksFailed'),
                message: translate('couldNotBeSkipped', {
                  count: failedTasks.length,
                }),
              })
            }
            refetchChores()
            clearSelection()
          } catch (error) {
            showError({
              title: translate('bulkSkipFailed'),
              message: translate('anUnexpectedErrorOccurredPleaseTryAgain'),
            })
          }
        }
        setConfirmModelConfig({})
      },
    })
  }, [
    getSelectedChoresData,
    showSuccess,
    showError,
    showUndo,
    refetchChores,
    clearSelection,
    setConfirmModelConfig,
  ])
  return {
    handleChoreAction,
    handleChangeDueDate,
    handleCompleteWithPastDate,
    handleAssigneeChange,
    handleCompleteWithNote,
    handleNudge,
    handleBulkComplete,
    handleBulkArchive,
    handleBulkDelete,
    handleBulkSkip,
  }
}
