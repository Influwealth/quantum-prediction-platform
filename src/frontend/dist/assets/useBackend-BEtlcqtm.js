var __typeError = (msg) => {
  throw TypeError(msg);
};
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);
var _client, _currentQuery, _currentQueryInitialState, _currentResult, _currentResultState, _currentResultOptions, _currentThenable, _selectError, _selectFn, _selectResult, _lastQueryWithDefinedData, _staleTimeoutId, _refetchIntervalId, _currentRefetchInterval, _trackedProps, _QueryObserver_instances, executeFetch_fn, updateStaleTimeout_fn, computeRefetchInterval_fn, updateRefetchInterval_fn, updateTimers_fn, clearStaleTimeout_fn, clearRefetchInterval_fn, updateQuery_fn, notify_fn, _a, _client2, _currentResult2, _currentMutation, _mutateOptions, _MutationObserver_instances, updateResult_fn, notify_fn2, _b;
import { W as Subscribable, Y as pendingThenable, _ as resolveEnabled, $ as shallowEqualObjects, a0 as resolveStaleTime, a1 as noop, a2 as environmentManager, a3 as isValidTimeout, a4 as timeUntilStale, a5 as timeoutManager, a6 as focusManager, a7 as fetchState, a8 as replaceData, a9 as notifyManager, aa as hashKey, ab as getDefaultState, r as reactExports, ac as shouldThrowError, ad as useQueryClient, j as jsxRuntimeExports, b as cn } from "./index-JXt_Dd-c.js";
var QueryObserver = (_a = class extends Subscribable {
  constructor(client, options) {
    super();
    __privateAdd(this, _QueryObserver_instances);
    __privateAdd(this, _client);
    __privateAdd(this, _currentQuery);
    __privateAdd(this, _currentQueryInitialState);
    __privateAdd(this, _currentResult);
    __privateAdd(this, _currentResultState);
    __privateAdd(this, _currentResultOptions);
    __privateAdd(this, _currentThenable);
    __privateAdd(this, _selectError);
    __privateAdd(this, _selectFn);
    __privateAdd(this, _selectResult);
    // This property keeps track of the last query with defined data.
    // It will be used to pass the previous data and query to the placeholder function between renders.
    __privateAdd(this, _lastQueryWithDefinedData);
    __privateAdd(this, _staleTimeoutId);
    __privateAdd(this, _refetchIntervalId);
    __privateAdd(this, _currentRefetchInterval);
    __privateAdd(this, _trackedProps, /* @__PURE__ */ new Set());
    this.options = options;
    __privateSet(this, _client, client);
    __privateSet(this, _selectError, null);
    __privateSet(this, _currentThenable, pendingThenable());
    this.bindMethods();
    this.setOptions(options);
  }
  bindMethods() {
    this.refetch = this.refetch.bind(this);
  }
  onSubscribe() {
    if (this.listeners.size === 1) {
      __privateGet(this, _currentQuery).addObserver(this);
      if (shouldFetchOnMount(__privateGet(this, _currentQuery), this.options)) {
        __privateMethod(this, _QueryObserver_instances, executeFetch_fn).call(this);
      } else {
        this.updateResult();
      }
      __privateMethod(this, _QueryObserver_instances, updateTimers_fn).call(this);
    }
  }
  onUnsubscribe() {
    if (!this.hasListeners()) {
      this.destroy();
    }
  }
  shouldFetchOnReconnect() {
    return shouldFetchOn(
      __privateGet(this, _currentQuery),
      this.options,
      this.options.refetchOnReconnect
    );
  }
  shouldFetchOnWindowFocus() {
    return shouldFetchOn(
      __privateGet(this, _currentQuery),
      this.options,
      this.options.refetchOnWindowFocus
    );
  }
  destroy() {
    this.listeners = /* @__PURE__ */ new Set();
    __privateMethod(this, _QueryObserver_instances, clearStaleTimeout_fn).call(this);
    __privateMethod(this, _QueryObserver_instances, clearRefetchInterval_fn).call(this);
    __privateGet(this, _currentQuery).removeObserver(this);
  }
  setOptions(options) {
    const prevOptions = this.options;
    const prevQuery = __privateGet(this, _currentQuery);
    this.options = __privateGet(this, _client).defaultQueryOptions(options);
    if (this.options.enabled !== void 0 && typeof this.options.enabled !== "boolean" && typeof this.options.enabled !== "function" && typeof resolveEnabled(this.options.enabled, __privateGet(this, _currentQuery)) !== "boolean") {
      throw new Error(
        "Expected enabled to be a boolean or a callback that returns a boolean"
      );
    }
    __privateMethod(this, _QueryObserver_instances, updateQuery_fn).call(this);
    __privateGet(this, _currentQuery).setOptions(this.options);
    if (prevOptions._defaulted && !shallowEqualObjects(this.options, prevOptions)) {
      __privateGet(this, _client).getQueryCache().notify({
        type: "observerOptionsUpdated",
        query: __privateGet(this, _currentQuery),
        observer: this
      });
    }
    const mounted = this.hasListeners();
    if (mounted && shouldFetchOptionally(
      __privateGet(this, _currentQuery),
      prevQuery,
      this.options,
      prevOptions
    )) {
      __privateMethod(this, _QueryObserver_instances, executeFetch_fn).call(this);
    }
    this.updateResult();
    if (mounted && (__privateGet(this, _currentQuery) !== prevQuery || resolveEnabled(this.options.enabled, __privateGet(this, _currentQuery)) !== resolveEnabled(prevOptions.enabled, __privateGet(this, _currentQuery)) || resolveStaleTime(this.options.staleTime, __privateGet(this, _currentQuery)) !== resolveStaleTime(prevOptions.staleTime, __privateGet(this, _currentQuery)))) {
      __privateMethod(this, _QueryObserver_instances, updateStaleTimeout_fn).call(this);
    }
    const nextRefetchInterval = __privateMethod(this, _QueryObserver_instances, computeRefetchInterval_fn).call(this);
    if (mounted && (__privateGet(this, _currentQuery) !== prevQuery || resolveEnabled(this.options.enabled, __privateGet(this, _currentQuery)) !== resolveEnabled(prevOptions.enabled, __privateGet(this, _currentQuery)) || nextRefetchInterval !== __privateGet(this, _currentRefetchInterval))) {
      __privateMethod(this, _QueryObserver_instances, updateRefetchInterval_fn).call(this, nextRefetchInterval);
    }
  }
  getOptimisticResult(options) {
    const query = __privateGet(this, _client).getQueryCache().build(__privateGet(this, _client), options);
    const result = this.createResult(query, options);
    if (shouldAssignObserverCurrentProperties(this, result)) {
      __privateSet(this, _currentResult, result);
      __privateSet(this, _currentResultOptions, this.options);
      __privateSet(this, _currentResultState, __privateGet(this, _currentQuery).state);
    }
    return result;
  }
  getCurrentResult() {
    return __privateGet(this, _currentResult);
  }
  trackResult(result, onPropTracked) {
    return new Proxy(result, {
      get: (target, key) => {
        this.trackProp(key);
        onPropTracked == null ? void 0 : onPropTracked(key);
        if (key === "promise") {
          this.trackProp("data");
          if (!this.options.experimental_prefetchInRender && __privateGet(this, _currentThenable).status === "pending") {
            __privateGet(this, _currentThenable).reject(
              new Error(
                "experimental_prefetchInRender feature flag is not enabled"
              )
            );
          }
        }
        return Reflect.get(target, key);
      }
    });
  }
  trackProp(key) {
    __privateGet(this, _trackedProps).add(key);
  }
  getCurrentQuery() {
    return __privateGet(this, _currentQuery);
  }
  refetch({ ...options } = {}) {
    return this.fetch({
      ...options
    });
  }
  fetchOptimistic(options) {
    const defaultedOptions = __privateGet(this, _client).defaultQueryOptions(options);
    const query = __privateGet(this, _client).getQueryCache().build(__privateGet(this, _client), defaultedOptions);
    return query.fetch().then(() => this.createResult(query, defaultedOptions));
  }
  fetch(fetchOptions) {
    return __privateMethod(this, _QueryObserver_instances, executeFetch_fn).call(this, {
      ...fetchOptions,
      cancelRefetch: fetchOptions.cancelRefetch ?? true
    }).then(() => {
      this.updateResult();
      return __privateGet(this, _currentResult);
    });
  }
  createResult(query, options) {
    var _a2;
    const prevQuery = __privateGet(this, _currentQuery);
    const prevOptions = this.options;
    const prevResult = __privateGet(this, _currentResult);
    const prevResultState = __privateGet(this, _currentResultState);
    const prevResultOptions = __privateGet(this, _currentResultOptions);
    const queryChange = query !== prevQuery;
    const queryInitialState = queryChange ? query.state : __privateGet(this, _currentQueryInitialState);
    const { state } = query;
    let newState = { ...state };
    let isPlaceholderData = false;
    let data;
    if (options._optimisticResults) {
      const mounted = this.hasListeners();
      const fetchOnMount = !mounted && shouldFetchOnMount(query, options);
      const fetchOptionally = mounted && shouldFetchOptionally(query, prevQuery, options, prevOptions);
      if (fetchOnMount || fetchOptionally) {
        newState = {
          ...newState,
          ...fetchState(state.data, query.options)
        };
      }
      if (options._optimisticResults === "isRestoring") {
        newState.fetchStatus = "idle";
      }
    }
    let { error, errorUpdatedAt, status } = newState;
    data = newState.data;
    let skipSelect = false;
    if (options.placeholderData !== void 0 && data === void 0 && status === "pending") {
      let placeholderData;
      if ((prevResult == null ? void 0 : prevResult.isPlaceholderData) && options.placeholderData === (prevResultOptions == null ? void 0 : prevResultOptions.placeholderData)) {
        placeholderData = prevResult.data;
        skipSelect = true;
      } else {
        placeholderData = typeof options.placeholderData === "function" ? options.placeholderData(
          (_a2 = __privateGet(this, _lastQueryWithDefinedData)) == null ? void 0 : _a2.state.data,
          __privateGet(this, _lastQueryWithDefinedData)
        ) : options.placeholderData;
      }
      if (placeholderData !== void 0) {
        status = "success";
        data = replaceData(
          prevResult == null ? void 0 : prevResult.data,
          placeholderData,
          options
        );
        isPlaceholderData = true;
      }
    }
    if (options.select && data !== void 0 && !skipSelect) {
      if (prevResult && data === (prevResultState == null ? void 0 : prevResultState.data) && options.select === __privateGet(this, _selectFn)) {
        data = __privateGet(this, _selectResult);
      } else {
        try {
          __privateSet(this, _selectFn, options.select);
          data = options.select(data);
          data = replaceData(prevResult == null ? void 0 : prevResult.data, data, options);
          __privateSet(this, _selectResult, data);
          __privateSet(this, _selectError, null);
        } catch (selectError) {
          __privateSet(this, _selectError, selectError);
        }
      }
    }
    if (__privateGet(this, _selectError)) {
      error = __privateGet(this, _selectError);
      data = __privateGet(this, _selectResult);
      errorUpdatedAt = Date.now();
      status = "error";
    }
    const isFetching = newState.fetchStatus === "fetching";
    const isPending = status === "pending";
    const isError = status === "error";
    const isLoading = isPending && isFetching;
    const hasData = data !== void 0;
    const result = {
      status,
      fetchStatus: newState.fetchStatus,
      isPending,
      isSuccess: status === "success",
      isError,
      isInitialLoading: isLoading,
      isLoading,
      data,
      dataUpdatedAt: newState.dataUpdatedAt,
      error,
      errorUpdatedAt,
      failureCount: newState.fetchFailureCount,
      failureReason: newState.fetchFailureReason,
      errorUpdateCount: newState.errorUpdateCount,
      isFetched: query.isFetched(),
      isFetchedAfterMount: newState.dataUpdateCount > queryInitialState.dataUpdateCount || newState.errorUpdateCount > queryInitialState.errorUpdateCount,
      isFetching,
      isRefetching: isFetching && !isPending,
      isLoadingError: isError && !hasData,
      isPaused: newState.fetchStatus === "paused",
      isPlaceholderData,
      isRefetchError: isError && hasData,
      isStale: isStale(query, options),
      refetch: this.refetch,
      promise: __privateGet(this, _currentThenable),
      isEnabled: resolveEnabled(options.enabled, query) !== false
    };
    const nextResult = result;
    if (this.options.experimental_prefetchInRender) {
      const hasResultData = nextResult.data !== void 0;
      const isErrorWithoutData = nextResult.status === "error" && !hasResultData;
      const finalizeThenableIfPossible = (thenable) => {
        if (isErrorWithoutData) {
          thenable.reject(nextResult.error);
        } else if (hasResultData) {
          thenable.resolve(nextResult.data);
        }
      };
      const recreateThenable = () => {
        const pending = __privateSet(this, _currentThenable, nextResult.promise = pendingThenable());
        finalizeThenableIfPossible(pending);
      };
      const prevThenable = __privateGet(this, _currentThenable);
      switch (prevThenable.status) {
        case "pending":
          if (query.queryHash === prevQuery.queryHash) {
            finalizeThenableIfPossible(prevThenable);
          }
          break;
        case "fulfilled":
          if (isErrorWithoutData || nextResult.data !== prevThenable.value) {
            recreateThenable();
          }
          break;
        case "rejected":
          if (!isErrorWithoutData || nextResult.error !== prevThenable.reason) {
            recreateThenable();
          }
          break;
      }
    }
    return nextResult;
  }
  updateResult() {
    const prevResult = __privateGet(this, _currentResult);
    const nextResult = this.createResult(__privateGet(this, _currentQuery), this.options);
    __privateSet(this, _currentResultState, __privateGet(this, _currentQuery).state);
    __privateSet(this, _currentResultOptions, this.options);
    if (__privateGet(this, _currentResultState).data !== void 0) {
      __privateSet(this, _lastQueryWithDefinedData, __privateGet(this, _currentQuery));
    }
    if (shallowEqualObjects(nextResult, prevResult)) {
      return;
    }
    __privateSet(this, _currentResult, nextResult);
    const shouldNotifyListeners = () => {
      if (!prevResult) {
        return true;
      }
      const { notifyOnChangeProps } = this.options;
      const notifyOnChangePropsValue = typeof notifyOnChangeProps === "function" ? notifyOnChangeProps() : notifyOnChangeProps;
      if (notifyOnChangePropsValue === "all" || !notifyOnChangePropsValue && !__privateGet(this, _trackedProps).size) {
        return true;
      }
      const includedProps = new Set(
        notifyOnChangePropsValue ?? __privateGet(this, _trackedProps)
      );
      if (this.options.throwOnError) {
        includedProps.add("error");
      }
      return Object.keys(__privateGet(this, _currentResult)).some((key) => {
        const typedKey = key;
        const changed = __privateGet(this, _currentResult)[typedKey] !== prevResult[typedKey];
        return changed && includedProps.has(typedKey);
      });
    };
    __privateMethod(this, _QueryObserver_instances, notify_fn).call(this, { listeners: shouldNotifyListeners() });
  }
  onQueryUpdate() {
    this.updateResult();
    if (this.hasListeners()) {
      __privateMethod(this, _QueryObserver_instances, updateTimers_fn).call(this);
    }
  }
}, _client = new WeakMap(), _currentQuery = new WeakMap(), _currentQueryInitialState = new WeakMap(), _currentResult = new WeakMap(), _currentResultState = new WeakMap(), _currentResultOptions = new WeakMap(), _currentThenable = new WeakMap(), _selectError = new WeakMap(), _selectFn = new WeakMap(), _selectResult = new WeakMap(), _lastQueryWithDefinedData = new WeakMap(), _staleTimeoutId = new WeakMap(), _refetchIntervalId = new WeakMap(), _currentRefetchInterval = new WeakMap(), _trackedProps = new WeakMap(), _QueryObserver_instances = new WeakSet(), executeFetch_fn = function(fetchOptions) {
  __privateMethod(this, _QueryObserver_instances, updateQuery_fn).call(this);
  let promise = __privateGet(this, _currentQuery).fetch(
    this.options,
    fetchOptions
  );
  if (!(fetchOptions == null ? void 0 : fetchOptions.throwOnError)) {
    promise = promise.catch(noop);
  }
  return promise;
}, updateStaleTimeout_fn = function() {
  __privateMethod(this, _QueryObserver_instances, clearStaleTimeout_fn).call(this);
  const staleTime = resolveStaleTime(
    this.options.staleTime,
    __privateGet(this, _currentQuery)
  );
  if (environmentManager.isServer() || __privateGet(this, _currentResult).isStale || !isValidTimeout(staleTime)) {
    return;
  }
  const time = timeUntilStale(__privateGet(this, _currentResult).dataUpdatedAt, staleTime);
  const timeout = time + 1;
  __privateSet(this, _staleTimeoutId, timeoutManager.setTimeout(() => {
    if (!__privateGet(this, _currentResult).isStale) {
      this.updateResult();
    }
  }, timeout));
}, computeRefetchInterval_fn = function() {
  return (typeof this.options.refetchInterval === "function" ? this.options.refetchInterval(__privateGet(this, _currentQuery)) : this.options.refetchInterval) ?? false;
}, updateRefetchInterval_fn = function(nextInterval) {
  __privateMethod(this, _QueryObserver_instances, clearRefetchInterval_fn).call(this);
  __privateSet(this, _currentRefetchInterval, nextInterval);
  if (environmentManager.isServer() || resolveEnabled(this.options.enabled, __privateGet(this, _currentQuery)) === false || !isValidTimeout(__privateGet(this, _currentRefetchInterval)) || __privateGet(this, _currentRefetchInterval) === 0) {
    return;
  }
  __privateSet(this, _refetchIntervalId, timeoutManager.setInterval(() => {
    if (this.options.refetchIntervalInBackground || focusManager.isFocused()) {
      __privateMethod(this, _QueryObserver_instances, executeFetch_fn).call(this);
    }
  }, __privateGet(this, _currentRefetchInterval)));
}, updateTimers_fn = function() {
  __privateMethod(this, _QueryObserver_instances, updateStaleTimeout_fn).call(this);
  __privateMethod(this, _QueryObserver_instances, updateRefetchInterval_fn).call(this, __privateMethod(this, _QueryObserver_instances, computeRefetchInterval_fn).call(this));
}, clearStaleTimeout_fn = function() {
  if (__privateGet(this, _staleTimeoutId)) {
    timeoutManager.clearTimeout(__privateGet(this, _staleTimeoutId));
    __privateSet(this, _staleTimeoutId, void 0);
  }
}, clearRefetchInterval_fn = function() {
  if (__privateGet(this, _refetchIntervalId)) {
    timeoutManager.clearInterval(__privateGet(this, _refetchIntervalId));
    __privateSet(this, _refetchIntervalId, void 0);
  }
}, updateQuery_fn = function() {
  const query = __privateGet(this, _client).getQueryCache().build(__privateGet(this, _client), this.options);
  if (query === __privateGet(this, _currentQuery)) {
    return;
  }
  const prevQuery = __privateGet(this, _currentQuery);
  __privateSet(this, _currentQuery, query);
  __privateSet(this, _currentQueryInitialState, query.state);
  if (this.hasListeners()) {
    prevQuery == null ? void 0 : prevQuery.removeObserver(this);
    query.addObserver(this);
  }
}, notify_fn = function(notifyOptions) {
  notifyManager.batch(() => {
    if (notifyOptions.listeners) {
      this.listeners.forEach((listener) => {
        listener(__privateGet(this, _currentResult));
      });
    }
    __privateGet(this, _client).getQueryCache().notify({
      query: __privateGet(this, _currentQuery),
      type: "observerResultsUpdated"
    });
  });
}, _a);
function shouldLoadOnMount(query, options) {
  return resolveEnabled(options.enabled, query) !== false && query.state.data === void 0 && !(query.state.status === "error" && options.retryOnMount === false);
}
function shouldFetchOnMount(query, options) {
  return shouldLoadOnMount(query, options) || query.state.data !== void 0 && shouldFetchOn(query, options, options.refetchOnMount);
}
function shouldFetchOn(query, options, field) {
  if (resolveEnabled(options.enabled, query) !== false && resolveStaleTime(options.staleTime, query) !== "static") {
    const value = typeof field === "function" ? field(query) : field;
    return value === "always" || value !== false && isStale(query, options);
  }
  return false;
}
function shouldFetchOptionally(query, prevQuery, options, prevOptions) {
  return (query !== prevQuery || resolveEnabled(prevOptions.enabled, query) === false) && (!options.suspense || query.state.status !== "error") && isStale(query, options);
}
function isStale(query, options) {
  return resolveEnabled(options.enabled, query) !== false && query.isStaleByTime(resolveStaleTime(options.staleTime, query));
}
function shouldAssignObserverCurrentProperties(observer, optimisticResult) {
  if (!shallowEqualObjects(observer.getCurrentResult(), optimisticResult)) {
    return true;
  }
  return false;
}
var MutationObserver = (_b = class extends Subscribable {
  constructor(client, options) {
    super();
    __privateAdd(this, _MutationObserver_instances);
    __privateAdd(this, _client2);
    __privateAdd(this, _currentResult2);
    __privateAdd(this, _currentMutation);
    __privateAdd(this, _mutateOptions);
    __privateSet(this, _client2, client);
    this.setOptions(options);
    this.bindMethods();
    __privateMethod(this, _MutationObserver_instances, updateResult_fn).call(this);
  }
  bindMethods() {
    this.mutate = this.mutate.bind(this);
    this.reset = this.reset.bind(this);
  }
  setOptions(options) {
    var _a2;
    const prevOptions = this.options;
    this.options = __privateGet(this, _client2).defaultMutationOptions(options);
    if (!shallowEqualObjects(this.options, prevOptions)) {
      __privateGet(this, _client2).getMutationCache().notify({
        type: "observerOptionsUpdated",
        mutation: __privateGet(this, _currentMutation),
        observer: this
      });
    }
    if ((prevOptions == null ? void 0 : prevOptions.mutationKey) && this.options.mutationKey && hashKey(prevOptions.mutationKey) !== hashKey(this.options.mutationKey)) {
      this.reset();
    } else if (((_a2 = __privateGet(this, _currentMutation)) == null ? void 0 : _a2.state.status) === "pending") {
      __privateGet(this, _currentMutation).setOptions(this.options);
    }
  }
  onUnsubscribe() {
    var _a2;
    if (!this.hasListeners()) {
      (_a2 = __privateGet(this, _currentMutation)) == null ? void 0 : _a2.removeObserver(this);
    }
  }
  onMutationUpdate(action) {
    __privateMethod(this, _MutationObserver_instances, updateResult_fn).call(this);
    __privateMethod(this, _MutationObserver_instances, notify_fn2).call(this, action);
  }
  getCurrentResult() {
    return __privateGet(this, _currentResult2);
  }
  reset() {
    var _a2;
    (_a2 = __privateGet(this, _currentMutation)) == null ? void 0 : _a2.removeObserver(this);
    __privateSet(this, _currentMutation, void 0);
    __privateMethod(this, _MutationObserver_instances, updateResult_fn).call(this);
    __privateMethod(this, _MutationObserver_instances, notify_fn2).call(this);
  }
  mutate(variables, options) {
    var _a2;
    __privateSet(this, _mutateOptions, options);
    (_a2 = __privateGet(this, _currentMutation)) == null ? void 0 : _a2.removeObserver(this);
    __privateSet(this, _currentMutation, __privateGet(this, _client2).getMutationCache().build(__privateGet(this, _client2), this.options));
    __privateGet(this, _currentMutation).addObserver(this);
    return __privateGet(this, _currentMutation).execute(variables);
  }
}, _client2 = new WeakMap(), _currentResult2 = new WeakMap(), _currentMutation = new WeakMap(), _mutateOptions = new WeakMap(), _MutationObserver_instances = new WeakSet(), updateResult_fn = function() {
  var _a2;
  const state = ((_a2 = __privateGet(this, _currentMutation)) == null ? void 0 : _a2.state) ?? getDefaultState();
  __privateSet(this, _currentResult2, {
    ...state,
    isPending: state.status === "pending",
    isSuccess: state.status === "success",
    isError: state.status === "error",
    isIdle: state.status === "idle",
    mutate: this.mutate,
    reset: this.reset
  });
}, notify_fn2 = function(action) {
  notifyManager.batch(() => {
    var _a2, _b2, _c, _d, _e, _f, _g, _h;
    if (__privateGet(this, _mutateOptions) && this.hasListeners()) {
      const variables = __privateGet(this, _currentResult2).variables;
      const onMutateResult = __privateGet(this, _currentResult2).context;
      const context = {
        client: __privateGet(this, _client2),
        meta: this.options.meta,
        mutationKey: this.options.mutationKey
      };
      if ((action == null ? void 0 : action.type) === "success") {
        try {
          (_b2 = (_a2 = __privateGet(this, _mutateOptions)).onSuccess) == null ? void 0 : _b2.call(
            _a2,
            action.data,
            variables,
            onMutateResult,
            context
          );
        } catch (e) {
          void Promise.reject(e);
        }
        try {
          (_d = (_c = __privateGet(this, _mutateOptions)).onSettled) == null ? void 0 : _d.call(
            _c,
            action.data,
            null,
            variables,
            onMutateResult,
            context
          );
        } catch (e) {
          void Promise.reject(e);
        }
      } else if ((action == null ? void 0 : action.type) === "error") {
        try {
          (_f = (_e = __privateGet(this, _mutateOptions)).onError) == null ? void 0 : _f.call(
            _e,
            action.error,
            variables,
            onMutateResult,
            context
          );
        } catch (e) {
          void Promise.reject(e);
        }
        try {
          (_h = (_g = __privateGet(this, _mutateOptions)).onSettled) == null ? void 0 : _h.call(
            _g,
            void 0,
            action.error,
            variables,
            onMutateResult,
            context
          );
        } catch (e) {
          void Promise.reject(e);
        }
      }
    }
    this.listeners.forEach((listener) => {
      listener(__privateGet(this, _currentResult2));
    });
  });
}, _b);
var IsRestoringContext = reactExports.createContext(false);
var useIsRestoring = () => reactExports.useContext(IsRestoringContext);
IsRestoringContext.Provider;
function createValue() {
  let isReset = false;
  return {
    clearReset: () => {
      isReset = false;
    },
    reset: () => {
      isReset = true;
    },
    isReset: () => {
      return isReset;
    }
  };
}
var QueryErrorResetBoundaryContext = reactExports.createContext(createValue());
var useQueryErrorResetBoundary = () => reactExports.useContext(QueryErrorResetBoundaryContext);
var ensurePreventErrorBoundaryRetry = (options, errorResetBoundary, query) => {
  const throwOnError = (query == null ? void 0 : query.state.error) && typeof options.throwOnError === "function" ? shouldThrowError(options.throwOnError, [query.state.error, query]) : options.throwOnError;
  if (options.suspense || options.experimental_prefetchInRender || throwOnError) {
    if (!errorResetBoundary.isReset()) {
      options.retryOnMount = false;
    }
  }
};
var useClearResetErrorBoundary = (errorResetBoundary) => {
  reactExports.useEffect(() => {
    errorResetBoundary.clearReset();
  }, [errorResetBoundary]);
};
var getHasError = ({
  result,
  errorResetBoundary,
  throwOnError,
  query,
  suspense
}) => {
  return result.isError && !errorResetBoundary.isReset() && !result.isFetching && query && (suspense && result.data === void 0 || shouldThrowError(throwOnError, [result.error, query]));
};
var ensureSuspenseTimers = (defaultedOptions) => {
  if (defaultedOptions.suspense) {
    const MIN_SUSPENSE_TIME_MS = 1e3;
    const clamp = (value) => value === "static" ? value : Math.max(value ?? MIN_SUSPENSE_TIME_MS, MIN_SUSPENSE_TIME_MS);
    const originalStaleTime = defaultedOptions.staleTime;
    defaultedOptions.staleTime = typeof originalStaleTime === "function" ? (...args) => clamp(originalStaleTime(...args)) : clamp(originalStaleTime);
    if (typeof defaultedOptions.gcTime === "number") {
      defaultedOptions.gcTime = Math.max(
        defaultedOptions.gcTime,
        MIN_SUSPENSE_TIME_MS
      );
    }
  }
};
var willFetch = (result, isRestoring) => result.isLoading && result.isFetching && !isRestoring;
var shouldSuspend = (defaultedOptions, result) => (defaultedOptions == null ? void 0 : defaultedOptions.suspense) && result.isPending;
var fetchOptimistic = (defaultedOptions, observer, errorResetBoundary) => observer.fetchOptimistic(defaultedOptions).catch(() => {
  errorResetBoundary.clearReset();
});
function useBaseQuery(options, Observer, queryClient) {
  var _a2, _b2, _c, _d;
  const isRestoring = useIsRestoring();
  const errorResetBoundary = useQueryErrorResetBoundary();
  const client = useQueryClient();
  const defaultedOptions = client.defaultQueryOptions(options);
  (_b2 = (_a2 = client.getDefaultOptions().queries) == null ? void 0 : _a2._experimental_beforeQuery) == null ? void 0 : _b2.call(
    _a2,
    defaultedOptions
  );
  const query = client.getQueryCache().get(defaultedOptions.queryHash);
  defaultedOptions._optimisticResults = isRestoring ? "isRestoring" : "optimistic";
  ensureSuspenseTimers(defaultedOptions);
  ensurePreventErrorBoundaryRetry(defaultedOptions, errorResetBoundary, query);
  useClearResetErrorBoundary(errorResetBoundary);
  const isNewCacheEntry = !client.getQueryCache().get(defaultedOptions.queryHash);
  const [observer] = reactExports.useState(
    () => new Observer(
      client,
      defaultedOptions
    )
  );
  const result = observer.getOptimisticResult(defaultedOptions);
  const shouldSubscribe = !isRestoring && options.subscribed !== false;
  reactExports.useSyncExternalStore(
    reactExports.useCallback(
      (onStoreChange) => {
        const unsubscribe = shouldSubscribe ? observer.subscribe(notifyManager.batchCalls(onStoreChange)) : noop;
        observer.updateResult();
        return unsubscribe;
      },
      [observer, shouldSubscribe]
    ),
    () => observer.getCurrentResult(),
    () => observer.getCurrentResult()
  );
  reactExports.useEffect(() => {
    observer.setOptions(defaultedOptions);
  }, [defaultedOptions, observer]);
  if (shouldSuspend(defaultedOptions, result)) {
    throw fetchOptimistic(defaultedOptions, observer, errorResetBoundary);
  }
  if (getHasError({
    result,
    errorResetBoundary,
    throwOnError: defaultedOptions.throwOnError,
    query,
    suspense: defaultedOptions.suspense
  })) {
    throw result.error;
  }
  (_d = (_c = client.getDefaultOptions().queries) == null ? void 0 : _c._experimental_afterQuery) == null ? void 0 : _d.call(
    _c,
    defaultedOptions,
    result
  );
  if (defaultedOptions.experimental_prefetchInRender && !environmentManager.isServer() && willFetch(result, isRestoring)) {
    const promise = isNewCacheEntry ? (
      // Fetch immediately on render in order to ensure `.promise` is resolved even if the component is unmounted
      fetchOptimistic(defaultedOptions, observer, errorResetBoundary)
    ) : (
      // subscribe to the "cache promise" so that we can finalize the currentThenable once data comes in
      query == null ? void 0 : query.promise
    );
    promise == null ? void 0 : promise.catch(noop).finally(() => {
      observer.updateResult();
    });
  }
  return !defaultedOptions.notifyOnChangeProps ? observer.trackResult(result) : result;
}
function useQuery(options, queryClient) {
  return useBaseQuery(options, QueryObserver);
}
function useMutation(options, queryClient) {
  const client = useQueryClient();
  const [observer] = reactExports.useState(
    () => new MutationObserver(
      client,
      options
    )
  );
  reactExports.useEffect(() => {
    observer.setOptions(options);
  }, [observer, options]);
  const result = reactExports.useSyncExternalStore(
    reactExports.useCallback(
      (onStoreChange) => observer.subscribe(notifyManager.batchCalls(onStoreChange)),
      [observer]
    ),
    () => observer.getCurrentResult(),
    () => observer.getCurrentResult()
  );
  const mutate = reactExports.useCallback(
    (variables, mutateOptions) => {
      observer.mutate(variables, mutateOptions).catch(noop);
    },
    [observer]
  );
  if (result.error && shouldThrowError(observer.options.throwOnError, [result.error])) {
    throw result.error;
  }
  return { ...result, mutate, mutateAsync: result.mutate };
}
function Card({ className, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      "data-slot": "card",
      className: cn(
        "bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm",
        className
      ),
      ...props
    }
  );
}
function CardHeader({ className, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      "data-slot": "card-header",
      className: cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className
      ),
      ...props
    }
  );
}
function CardTitle({ className, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      "data-slot": "card-title",
      className: cn("leading-none font-semibold", className),
      ...props
    }
  );
}
function CardContent({ className, ...props }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      "data-slot": "card-content",
      className: cn("px-6", className),
      ...props
    }
  );
}
const MOCK_PREDICTIONS = [
  {
    id: "pred-001",
    title: "Lakers vs Warriors — Lakers Win",
    description: "Based on recent form, injury reports, and home court advantage analysis.",
    category: "sports",
    source: "theoddsapi",
    confidence: 82,
    probability: 78,
    trend: "up",
    status: "active",
    outcome: null,
    resolvesAt: new Date(Date.now() + 3 * 36e5).toISOString(),
    createdAt: new Date(Date.now() - 36e5).toISOString(),
    tags: ["NBA", "Basketball", "West"],
    algorithmVersion: "QPE-v2.4"
  },
  {
    id: "pred-002",
    title: "BTC above $70K by end of month",
    description: "Momentum indicators and on-chain metrics signal continued bullish pressure.",
    category: "crypto",
    source: "polymarket",
    confidence: 67,
    probability: 61,
    trend: "up",
    status: "active",
    outcome: null,
    resolvesAt: new Date(Date.now() + 7 * 864e5).toISOString(),
    createdAt: new Date(Date.now() - 72e5).toISOString(),
    tags: ["Bitcoin", "Crypto", "Macro"],
    algorithmVersion: "QPE-v2.4"
  },
  {
    id: "pred-003",
    title: "US Tech Sector gains > 2% this week",
    description: "Fed signals and earnings season catalyst driving positive sentiment.",
    category: "finance",
    source: "alphavantage",
    confidence: 54,
    probability: 49,
    trend: "neutral",
    status: "active",
    outcome: null,
    resolvesAt: new Date(Date.now() + 5 * 864e5).toISOString(),
    createdAt: new Date(Date.now() - 18e5).toISOString(),
    tags: ["Stocks", "Tech", "NASDAQ"],
    algorithmVersion: "QPE-v2.4"
  },
  {
    id: "pred-004",
    title: "Chiefs win Super Bowl LX",
    description: "Dynasty trajectory and offensive line dominance give edge in simulation.",
    category: "sports",
    source: "theoddsapi",
    confidence: 71,
    probability: 65,
    trend: "up",
    status: "active",
    outcome: null,
    resolvesAt: new Date(Date.now() + 90 * 864e5).toISOString(),
    createdAt: new Date(Date.now() - 144e5).toISOString(),
    tags: ["NFL", "Football", "Championship"],
    algorithmVersion: "QPE-v2.4"
  },
  {
    id: "pred-005",
    title: "EU inflation drops below 2% by Q3",
    description: "ECB rate policy and energy prices trending toward target conditions.",
    category: "finance",
    source: "newsapi",
    confidence: 48,
    probability: 44,
    trend: "down",
    status: "active",
    outcome: null,
    resolvesAt: new Date(Date.now() + 60 * 864e5).toISOString(),
    createdAt: new Date(Date.now() - 216e5).toISOString(),
    tags: ["Economics", "EU", "Inflation"],
    algorithmVersion: "QPE-v2.4"
  },
  {
    id: "pred-006",
    title: "Republican wins 2026 midterm Senate majority",
    description: "Historical patterns, polling aggregation, and voter sentiment analysis.",
    category: "politics",
    source: "polymarket",
    confidence: 63,
    probability: 58,
    trend: "neutral",
    status: "active",
    outcome: null,
    resolvesAt: new Date(Date.now() + 180 * 864e5).toISOString(),
    createdAt: new Date(Date.now() - 36e5).toISOString(),
    tags: ["US Politics", "Senate", "2026"],
    algorithmVersion: "QPE-v2.4"
  }
];
const MOCK_CATEGORIES = [
  {
    id: "sports",
    name: "Sports",
    description: "Live game predictions and championship odds",
    icon: "🏆",
    activeCount: 47,
    winRate: 71
  },
  {
    id: "politics",
    name: "Politics",
    description: "Election outcomes and policy predictions",
    icon: "🗾️",
    activeCount: 18,
    winRate: 63
  },
  {
    id: "finance",
    name: "Finance",
    description: "Market moves, indices, and economic indicators",
    icon: "📈",
    activeCount: 33,
    winRate: 58
  },
  {
    id: "crypto",
    name: "Crypto",
    description: "Digital asset price and sentiment predictions",
    icon: "₿",
    activeCount: 29,
    winRate: 65
  },
  {
    id: "entertainment",
    name: "Entertainment",
    description: "Awards, box office, and cultural events",
    icon: "🎦",
    activeCount: 12,
    winRate: 55
  },
  {
    id: "science",
    name: "Science",
    description: "Research breakthroughs and scientific milestones",
    icon: "🔬",
    activeCount: 8,
    winRate: 72
  }
];
const MOCK_SOURCES = [
  {
    id: "polymarket",
    name: "Polymarket",
    description: "Decentralized prediction market",
    status: "active",
    lastFetchedAt: new Date(Date.now() - 6e5).toISOString(),
    requestsToday: 847,
    dailyLimit: 1e4
  },
  {
    id: "theoddsapi",
    name: "The Odds API",
    description: "Real-time sports betting odds",
    status: "active",
    lastFetchedAt: new Date(Date.now() - 3e5).toISOString(),
    requestsToday: 1243,
    dailyLimit: 5e3,
    apiKey: "••••••••••••a4f2"
  },
  {
    id: "alphavantage",
    name: "Alpha Vantage",
    description: "Stock market and forex data",
    status: "active",
    lastFetchedAt: new Date(Date.now() - 9e5).toISOString(),
    requestsToday: 312,
    dailyLimit: 500,
    apiKey: "••••••••••••9c1b"
  },
  {
    id: "newsapi",
    name: "NewsAPI",
    description: "Global news sentiment analysis",
    status: "active",
    lastFetchedAt: new Date(Date.now() - 12e5).toISOString(),
    requestsToday: 567,
    dailyLimit: 1e3,
    apiKey: "••••••••••••7e3d"
  },
  {
    id: "apify",
    name: "Apify",
    description: "Web scraping and data extraction",
    status: "degraded",
    lastFetchedAt: new Date(Date.now() - 36e5).toISOString(),
    requestsToday: 89,
    dailyLimit: 200,
    apiKey: "••••••••••••2a9f"
  },
  {
    id: "internal",
    name: "Internal Engine",
    description: "Quantum algorithm outputs",
    status: "active",
    lastFetchedAt: new Date(Date.now() - 6e4).toISOString(),
    requestsToday: 9999,
    dailyLimit: 99999
  }
];
const MOCK_CALIBRATION = [
  {
    confidenceLow: 50,
    confidenceHigh: 60,
    predicted: 55,
    actual: 52,
    count: 143
  },
  {
    confidenceLow: 60,
    confidenceHigh: 70,
    predicted: 65,
    actual: 61,
    count: 218
  },
  {
    confidenceLow: 70,
    confidenceHigh: 80,
    predicted: 75,
    actual: 72,
    count: 192
  },
  {
    confidenceLow: 80,
    confidenceHigh: 90,
    predicted: 85,
    actual: 81,
    count: 134
  },
  {
    confidenceLow: 90,
    confidenceHigh: 100,
    predicted: 95,
    actual: 88,
    count: 47
  }
];
const AUDIT_TITLES = [
  "Lakers beat Warriors by 8+",
  "BTC above $70K by month end",
  "Fed holds rates in June meeting",
  "Republican wins Senate seat PA",
  "S&P 500 gains >2% this week",
  "Chiefs cover the spread vs Bills",
  "ETH outperforms BTC in Q2",
  "EU inflation drops below 2.5%",
  "Oscars Best Picture: Oppenheimer sequel",
  "NVIDIA beats earnings estimates",
  "Celtics win NBA title",
  "EUR/USD above 1.12 by year end",
  "UK general election — Labour majority",
  "AAPL stock above $210 by August",
  "Man City win Premier League",
  "Gold above $2400 per ounce",
  "DNC candidate leads early polls",
  "Climate bill passes committee vote",
  "Tesla deliveries beat Q3 estimate",
  "World Cup 2026 host opens on schedule"
];
const AUDIT_CATEGORIES = [
  "sports",
  "crypto",
  "finance",
  "politics",
  "finance",
  "sports",
  "crypto",
  "finance",
  "entertainment",
  "finance",
  "sports",
  "finance",
  "politics",
  "finance",
  "sports",
  "finance",
  "politics",
  "politics",
  "finance",
  "entertainment"
];
const AUDIT_SOURCES = [
  "theoddsapi",
  "polymarket",
  "alphavantage",
  "polymarket",
  "alphavantage",
  "theoddsapi",
  "polymarket",
  "newsapi",
  "apify",
  "alphavantage",
  "theoddsapi",
  "alphavantage",
  "newsapi",
  "alphavantage",
  "theoddsapi",
  "alphavantage",
  "newsapi",
  "polymarket",
  "alphavantage",
  "apify"
];
const AUDIT_OUTCOMES = [
  "win",
  "loss",
  "win",
  "win",
  "loss",
  "win",
  "win",
  "loss",
  "win",
  "win",
  "loss",
  "win",
  "win",
  "loss",
  "win",
  "win",
  "loss",
  "win",
  "win",
  "loss"
];
const MOCK_AUDIT = Array.from({ length: 90 }, (_, i) => {
  const titleIdx = i % AUDIT_TITLES.length;
  const conf = 50 + Math.floor((i * 7 + 13) % 45);
  const prob = 45 + Math.floor((i * 11 + 7) % 50);
  return {
    id: `audit-${String(i + 1).padStart(3, "0")}`,
    predictionId: `pred-${String(i + 100).padStart(3, "0")}`,
    predictionTitle: AUDIT_TITLES[titleIdx],
    category: AUDIT_CATEGORIES[titleIdx],
    source: AUDIT_SOURCES[titleIdx],
    confidence: conf,
    predictedProbability: prob,
    actualOutcome: AUDIT_OUTCOMES[titleIdx],
    resolvedAt: new Date(Date.now() - (i + 1) * 864e5).toISOString(),
    algorithmVersion: i < 45 ? "QPE-v2.3" : "QPE-v2.4",
    calibrationError: Math.abs(conf - prob)
  };
});
const MOCK_ALGORITHM = {
  version: "QPE-v2.4",
  confidenceThresholdHigh: 75,
  confidenceThresholdMedium: 55,
  enabledCategories: [
    "sports",
    "politics",
    "finance",
    "crypto",
    "entertainment",
    "science"
  ],
  enabledSources: [
    "polymarket",
    "theoddsapi",
    "alphavantage",
    "newsapi",
    "apify",
    "internal"
  ],
  updateIntervalMinutes: 60,
  polymarketWeight: 0.35,
  oddsApiWeight: 0.3,
  alphaVantageWeight: 0.2,
  newsApiWeight: 0.15,
  quantumNoiseLevel: 0.08,
  lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
};
const MOCK_ACCURACY = [
  {
    category: "all",
    totalPredictions: 734,
    wins: 487,
    losses: 211,
    pushes: 36,
    winRate: 67,
    avgConfidence: 71,
    profitLoss: 124.5,
    period: "30d"
  },
  {
    category: "sports",
    totalPredictions: 243,
    wins: 172,
    losses: 58,
    pushes: 13,
    winRate: 71,
    avgConfidence: 74,
    profitLoss: 68.2,
    period: "30d"
  },
  {
    category: "crypto",
    totalPredictions: 156,
    wins: 101,
    losses: 47,
    pushes: 8,
    winRate: 65,
    avgConfidence: 68,
    profitLoss: 31.4,
    period: "30d"
  },
  {
    category: "finance",
    totalPredictions: 187,
    wins: 108,
    losses: 68,
    pushes: 11,
    winRate: 58,
    avgConfidence: 65,
    profitLoss: 12.8,
    period: "30d"
  },
  {
    category: "politics",
    totalPredictions: 89,
    wins: 56,
    losses: 29,
    pushes: 4,
    winRate: 63,
    avgConfidence: 70,
    profitLoss: 8.1,
    period: "30d"
  }
];
const MOCK_STATS = {
  totalActive: 147,
  avgConfidence: 71,
  globalWinRate: 67,
  totalResolved: 734,
  topCategory: "sports",
  lastUpdatedAt: (/* @__PURE__ */ new Date()).toISOString()
};
const STALE_TIME = 6e4;
function useListPredictions(filters) {
  return useQuery({
    queryKey: ["predictions", filters],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 400));
      let results = [...MOCK_PREDICTIONS];
      if (filters == null ? void 0 : filters.category)
        results = results.filter((p) => p.category === filters.category);
      if (filters == null ? void 0 : filters.status)
        results = results.filter((p) => p.status === filters.status);
      if ((filters == null ? void 0 : filters.minConfidence) != null)
        results = results.filter(
          (p) => p.confidence >= (filters.minConfidence ?? 0)
        );
      if ((filters == null ? void 0 : filters.maxConfidence) != null)
        results = results.filter(
          (p) => p.confidence <= (filters.maxConfidence ?? 100)
        );
      if (filters == null ? void 0 : filters.search) {
        const q = filters.search.toLowerCase();
        results = results.filter((p) => p.title.toLowerCase().includes(q));
      }
      return results;
    },
    staleTime: STALE_TIME
  });
}
function useGetPrediction(id) {
  return useQuery({
    queryKey: ["prediction", id],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 200));
      const found = MOCK_PREDICTIONS.find((p) => p.id === id);
      if (!found) throw new Error(`Prediction ${id} not found`);
      return found;
    },
    enabled: !!id,
    staleTime: STALE_TIME
  });
}
function useGetCategoryAccuracy(category = "all", period = "30d") {
  return useQuery({
    queryKey: ["accuracy", category, period],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return MOCK_ACCURACY.find((a) => a.category === category) ?? MOCK_ACCURACY[0];
    },
    staleTime: STALE_TIME
  });
}
function useGetAllAccuracy(period = "30d") {
  return useQuery({
    queryKey: ["accuracy-all", period],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 300));
      return MOCK_ACCURACY;
    },
    staleTime: STALE_TIME
  });
}
function useGetGlobalCalibration() {
  return useQuery({
    queryKey: ["calibration"],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 250));
      return MOCK_CALIBRATION;
    },
    staleTime: STALE_TIME
  });
}
function useListSources() {
  return useQuery({
    queryKey: ["sources"],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 200));
      return MOCK_SOURCES;
    },
    staleTime: STALE_TIME
  });
}
function useListCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 200));
      return MOCK_CATEGORIES;
    },
    staleTime: STALE_TIME
  });
}
function useGetAlgorithmConfig() {
  return useQuery({
    queryKey: ["algorithm-config"],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 200));
      return MOCK_ALGORITHM;
    },
    staleTime: STALE_TIME
  });
}
function useQueryAuditTrail(filters) {
  return useQuery({
    queryKey: ["audit-trail", filters],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 350));
      let results = [...MOCK_AUDIT];
      if (filters == null ? void 0 : filters.category)
        results = results.filter((a) => a.category === filters.category);
      if (filters == null ? void 0 : filters.limit) results = results.slice(0, filters.limit);
      return results;
    },
    staleTime: STALE_TIME
  });
}
function useGetDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      await new Promise((r) => setTimeout(r, 150));
      return MOCK_STATS;
    },
    staleTime: STALE_TIME
  });
}
function useUpdateAlgorithmConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (config) => {
      await new Promise((r) => setTimeout(r, 500));
      return {
        ...MOCK_ALGORITHM,
        ...config,
        lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["algorithm-config"] });
    }
  });
}
export {
  Card as C,
  useGetDashboardStats as a,
  CardHeader as b,
  CardTitle as c,
  CardContent as d,
  useGetAllAccuracy as e,
  useGetGlobalCalibration as f,
  useListSources as g,
  useQueryAuditTrail as h,
  useListCategories as i,
  useGetAlgorithmConfig as j,
  useUpdateAlgorithmConfig as k,
  useGetPrediction as l,
  useGetCategoryAccuracy as m,
  useListPredictions as u
};
