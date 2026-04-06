import { useCallback, forwardRef } from "react";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../constants/colors";

const BaseBottomSheet = forwardRef(function BaseBottomSheet(
  { snapPoints, enableDynamic = false, onClose, children },
  ref,
) {
  const insets = useSafeAreaInsets();

  const points = snapPoints
    ? Array.isArray(snapPoints)
      ? snapPoints
      : [snapPoints]
    : ["50%"];

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.6}
      />
    ),
    [],
  );

  const sheetProps = enableDynamic
    ? { enableDynamicSizing: true }
    : { snapPoints: points };

  return (
    <BottomSheet
      ref={ref}
      index={-1}
      {...sheetProps}
      enablePanDownToClose
      onClose={onClose}
      backdropComponent={renderBackdrop}
      backgroundStyle={styles.bg}
      handleIndicatorStyle={styles.handle}
    >
      <BottomSheetView style={{ paddingBottom: insets.bottom + 16 }}>
        {children}
      </BottomSheetView>
    </BottomSheet>
  );
});

export default BaseBottomSheet;

const styles = {
  bg: {
    backgroundColor: Colors.dark200,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: Colors.dark500,
  },
  handle: {
    backgroundColor: Colors.dark500,
    width: 36,
  },
};
