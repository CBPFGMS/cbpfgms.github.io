import useData from "./utils/api";
import Loading from "./components/Loading";
import Error from "./components/Error";
import DataContext from "./context/DataContext";
import MainContainer from "./components/MainContainer";

function App() {
	const {
		data,
		dataIndicators,
		lists,
		inDataLists,
		totalBeneficiariesData,
		totalBeneficiariesTranche1Data,
		totalBeneficiariesTranche2Data,
		allocationsLollipopData,
		loading,
		error,
		progress,
		totalFiles,
	} = useData();

	return loading ? (
		<Loading
			progress={progress}
			totalFiles={totalFiles}
		/>
	) : error ? (
		<Error error={error} />
	) : (
		<DataContext.Provider
			value={{
				data,
				dataIndicators,
				lists,
				inDataLists,
				totalBeneficiariesData,
				totalBeneficiariesTranche1Data,
				totalBeneficiariesTranche2Data,
				allocationsLollipopData,
			}}
		>
			<MainContainer />
		</DataContext.Provider>
	);
}

export default App;
