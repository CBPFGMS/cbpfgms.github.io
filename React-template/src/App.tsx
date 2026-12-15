import { Suspense, useMemo, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import Loading from "./components/Loading";
import ErrorFallback from "./components/ErrorFallback";
import { fetchAppData, type AppData } from "./utils/api";
import DataContext from "./context/DataContext";
import MainContainer from "./components/MainContainer";

type AppProps = {
	//props here
};

let latestAppDataRequest: {
	key: string;
	promise: Promise<AppData>;
} | null = null;

function getAppDataRequest(
	//parameters here
	attempt: number,
): Promise<AppData> {
	const key = `${CREATE - UNIQUE - KEY}:${attempt}`;
	if (latestAppDataRequest?.key !== key) {
		latestAppDataRequest = {
			key,
			promise: fetchAppData(/*fetch data arguments*/),
		};
	}
	return latestAppDataRequest.promise;
}

function App({}: AppProps) {
	const [attempt, setAttempt] = useState(0);
	const dataPromise = useMemo(() => {
		return getAppDataRequest(/* arguments */ attempt);
	}, [attempt]);

	return (
		<ErrorBoundary
			FallbackComponent={ErrorFallback}
			onError={error => console.error("Dashboard error:", error)}
			onReset={() => setAttempt(current => current + 1)}
		>
			<Suspense fallback={<Loading />}>
				<DataContext.Provider value={dataPromise}>
					<MainContainer /* props */ />
				</DataContext.Provider>
			</Suspense>
		</ErrorBoundary>
	);
}

export default App;
