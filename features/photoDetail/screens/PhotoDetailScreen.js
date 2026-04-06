import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  Image,
  StatusBar,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowLeft,
  Heart,
  FolderPlus,
  Download,
  Share2,
  Calendar,
} from "lucide-react-native";
import { useState, useRef, useMemo, useEffect } from "react";
import { Colors } from "../../../constants/colors";
import * as FileSystem from "expo-file-system/legacy";
import * as MediaLibrary from "expo-media-library";
import { fetchPhotoById } from "../../../services/unsplash";
import useCollections from "../../../hooks/useCollections";
import useCollectionActions from "../../../hooks/useCollectionActions";
import useFavorites from "../../../hooks/useFavorites";
import useDownloads from "../../../hooks/useDownloads";
import usePhotoCollections from "../../../hooks/usePhotoCollections";
import AddToCollectionSheet from "../../collections/components/AddToCollectionSheet";
import Toast from "react-native-toast-message";

const { width, height } = Dimensions.get("window");

export default function PhotoDetailScreen({ navigation, route }) {
  const { photo } = route.params;
  const insets = useSafeAreaInsets();
  const [fullscreen, setFullscreen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [fullPhoto, setFullPhoto] = useState(photo);

  // Koleksiyondan gelen fotoğraflarda eksik alanlar olabilir
  // Arka planda Unsplash'ten tam veriyi çek
  useEffect(() => {
    const isIncomplete =
      !photo.photographer?.name ||
      photo.likes === 0 ||
      photo.likes === undefined;

    if (isIncomplete) {
      fetchPhotoById(photo.id)
        .then((data) => setFullPhoto(data))
        .catch(() => {}); // hata olursa mevcut veriyle devam et
    }
  }, [photo.id]);
  const collectSheetRef = useRef(null);

  const { collections } = useCollections();
  const {
    isFavorite,
    addFavorite,
    removeFavorite,
    isAdding: isFavAdding,
    isRemoving: isFavRemoving,
  } = useFavorites();
  const favorited = isFavorite(photo.id);
  const favLoading = isFavAdding || isFavRemoving;

  const { isDownloaded, saveDownload } = useDownloads();
  const downloaded = isDownloaded(photo.id);
  const { addToCollection, removeFromCollection, isAdding, isRemoving } =
    useCollectionActions();
  const { collectionIds } = usePhotoCollections(photo.id);

  const handleDownload = async () => {
    if (downloading) return;

    try {
      setDownloading(true);

      // 1. Galeri İzni İste
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Toast.show({
          type: "error",
          text1: "Permission denied",
          text2: "Allow photo library access to download.",
        });
        return;
      }

      // 2. Hazırlık: İndirilecek URL ve Kayıt Yolu
      const downloadUrl = fullPhoto.fullUrl ?? fullPhoto.url;
      if (!downloadUrl) throw new Error("Photo URL not found");

      const fileUri = `${FileSystem.cacheDirectory}pixora_${photo.id}.jpg`;

      // 3. Dosyayı Cihazın Önbelleğine İndir
      const downloadResult = await FileSystem.downloadAsync(
        downloadUrl,
        fileUri,
      );

      // 4. Önbellekteki Dosyayı Galeriye (Camera Roll) Kaydet
      await MediaLibrary.saveToLibraryAsync(downloadResult.uri);

      // 5. Supabase/Veritabanı Kaydı (Hook'tan gelen fonksiyon)
      await saveDownload(fullPhoto);

      // 6. Başarılı Mesajı
      Toast.show({
        type: "success",
        text1: "Saved to gallery",
        text2: "Photo downloaded successfully.",
      });

      // 7. Temizlik: Önbellekteki geçici dosyayı sil
      await FileSystem.deleteAsync(fileUri, { idempotent: true });
    } catch (err) {
      console.error("[Download Error]", err);
      Toast.show({
        type: "error",
        text1: "Download failed",
        text2: "Something went wrong. Try again.",
      });
    } finally {
      setDownloading(false);
    }
  };

  // Anlık değişiklikler — Supabase cache yenilenene kadar optimistik state
  const [localAddedIds, setLocalAddedIds] = useState(new Set());
  const [localRemovedIds, setLocalRemovedIds] = useState(new Set());
  const addedIds = new Set(
    [...collectionIds, ...localAddedIds].filter(
      (id) => !localRemovedIds.has(id),
    ),
  );

  const aspectRatio = photo.height / photo.width;
  const photoHeight = Math.min(width * aspectRatio, height * 0.65);
  const formattedDate = formatDate(photo.createdAt);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* ── Fotoğraf ──────────────────────────────────── */}
        <TouchableOpacity
          style={[styles.photoWrapper, { height: photoHeight }]}
          onPress={() => setFullscreen(true)}
          activeOpacity={1}
        >
          <Image
            source={{ uri: fullPhoto.url }}
            style={styles.photo}
            resizeMode="cover"
          />

          {/* Üst gradient — butonlar için */}
          <LinearGradient
            colors={[Colors.dark100_85, Colors.transparent]}
            style={styles.topGradient}
          />

          {/* Tam ekran ipucu */}
          <View style={styles.fullscreenHint}>
            <Text style={styles.fullscreenHintText}>Tap to expand</Text>
          </View>

          {/* Geri butonu */}
          <TouchableOpacity
            style={[styles.backBtn, { top: insets.top + 12 }]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <ArrowLeft size={20} color={Colors.neutral100} strokeWidth={2} />
          </TouchableOpacity>

          {/* Paylaş butonu */}
          <TouchableOpacity
            style={[styles.shareBtn, { top: insets.top + 12 }]}
            activeOpacity={0.8}
          >
            <Share2 size={20} color={Colors.neutral100} strokeWidth={1.75} />
          </TouchableOpacity>
        </TouchableOpacity>

        {/* ── Bilgi kartı ───────────────────────────────── */}
        <View style={styles.card}>
          {/* Fotoğrafçı */}
          <View style={styles.photographerRow}>
            <View style={styles.avatarWrapper}>
              {photo.photographer.avatarUrl ? (
                <Image
                  source={{ uri: photo.photographer.avatarUrl }}
                  style={styles.avatar}
                />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarInitial}>
                    {photo.photographer.name?.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.photographerInfo}>
              <Text style={styles.photographerName} numberOfLines={1}>
                {photo.photographer.name}
              </Text>
              <Text style={styles.photographerUsername} numberOfLines={1}>
                @{photo.photographer.username}
              </Text>
            </View>
          </View>

          {/* Açıklama */}
          {fullPhoto.description && (
            <Text style={styles.description}>{fullPhoto.description}</Text>
          )}

          {/* Meta bilgiler */}
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Heart
                size={14}
                color={Colors.red400}
                fill={Colors.red400}
                strokeWidth={0}
              />
              <Text style={styles.metaText}>
                {formatLikes(photo.likes)} likes
              </Text>
            </View>

            {formattedDate && (
              <View style={styles.metaItem}>
                <Calendar
                  size={14}
                  color={Colors.neutral400}
                  strokeWidth={1.75}
                />
                <Text style={styles.metaText}>{formattedDate}</Text>
              </View>
            )}

            <View style={styles.metaItem}>
              <Text style={styles.metaText}>
                {fullPhoto.width} × {fullPhoto.height}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* ── Aksiyon butonları ─────────────────────── */}
          <View style={styles.actions}>
            {/* Favoriye ekle */}
            <TouchableOpacity
              style={styles.actionBtn}
              activeOpacity={0.8}
              disabled={favLoading}
              onPress={async () => {
                try {
                  if (favorited) {
                    await removeFavorite(photo.id);
                  } else {
                    await addFavorite(fullPhoto);
                  }
                } catch {
                  Toast.show({ type: "error", text1: "Something went wrong" });
                }
              }}
            >
              <View
                style={[
                  styles.actionIcon,
                  favorited
                    ? styles.actionIconFavoriteActive
                    : styles.actionIconFavorite,
                ]}
              >
                {favLoading ? (
                  <ActivityIndicator size="small" color={Colors.red400} />
                ) : (
                  <Heart
                    size={22}
                    color={Colors.red400}
                    strokeWidth={1.75}
                    fill={favorited ? Colors.red400 : "none"}
                  />
                )}
              </View>
              <Text
                style={[
                  styles.actionLabel,
                  favorited && styles.actionLabelFavorited,
                ]}
              >
                {favorited ? "Favorited" : "Favorite"}
              </Text>
            </TouchableOpacity>

            {/* Koleksiyona ekle */}
            <TouchableOpacity
              style={styles.actionBtn}
              activeOpacity={0.8}
              onPress={() => {
                if (collections.length === 0) {
                  Toast.show({
                    type: "info",
                    text1: "No collections",
                    text2: "Create a collection first.",
                  });
                  return;
                }
                collectSheetRef.current?.expand();
              }}
            >
              <View
                style={[
                  styles.actionIcon,
                  addedIds.size > 0
                    ? styles.actionIconCollected
                    : styles.actionIconCollection,
                ]}
              >
                <FolderPlus
                  size={22}
                  color={addedIds.size > 0 ? Colors.teal400 : Colors.teal400}
                  strokeWidth={1.75}
                />
              </View>
              <Text
                style={[
                  styles.actionLabel,
                  addedIds.size > 0 && styles.actionLabelCollected,
                ]}
              >
                {addedIds.size > 0 ? "Collected" : "Collect"}
              </Text>
            </TouchableOpacity>

            {/* İndir */}
            <TouchableOpacity
              style={styles.actionBtn}
              activeOpacity={0.8}
              disabled={downloading}
              onPress={handleDownload}
            >
              <View
                style={[
                  styles.actionIcon,
                  downloaded || downloading
                    ? styles.actionIconDownloadDone
                    : styles.actionIconDownload,
                ]}
              >
                {downloading ? (
                  <ActivityIndicator size="small" color={Colors.blue400} />
                ) : (
                  <Download
                    size={22}
                    color={Colors.blue400}
                    strokeWidth={1.75}
                    fill={downloaded ? Colors.blue400 : "none"}
                  />
                )}
              </View>
              <Text
                style={[
                  styles.actionLabel,
                  downloaded && styles.actionLabelDownloaded,
                ]}
              >
                {downloading ? "Saving..." : downloaded ? "Saved" : "Download"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* ── Koleksiyon sheet ──────────────────────── */}
      <AddToCollectionSheet
        bottomSheetRef={collectSheetRef}
        collections={collections}
        addedIds={addedIds}
        onToggle={async (collection, isAlreadyAdded) => {
          try {
            if (isAlreadyAdded) {
              // Optimistik çıkar
              setLocalRemovedIds((prev) => new Set([...prev, collection.id]));
              setLocalAddedIds((prev) => {
                const s = new Set(prev);
                s.delete(collection.id);
                return s;
              });
              await removeFromCollection({
                collectionId: collection.id,
                photoId: photo.id,
              });
              Toast.show({
                type: "success",
                text1: "Removed from collection",
                text2: collection.name,
              });
            } else {
              // Optimistik ekle
              setLocalAddedIds((prev) => new Set([...prev, collection.id]));
              setLocalRemovedIds((prev) => {
                const s = new Set(prev);
                s.delete(collection.id);
                return s;
              });
              await addToCollection({ collectionId: collection.id, photo });
              Toast.show({
                type: "success",
                text1: "Added to collection",
                text2: collection.name,
              });
            }
          } catch {
            // Hata durumunda geri al
            if (isAlreadyAdded) {
              setLocalRemovedIds((prev) => {
                const s = new Set(prev);
                s.delete(collection.id);
                return s;
              });
            } else {
              setLocalAddedIds((prev) => {
                const s = new Set(prev);
                s.delete(collection.id);
                return s;
              });
            }
            Toast.show({
              type: "error",
              text1: "Something went wrong",
              text2: "Please try again.",
            });
          }
        }}
      />

      {/* ── Tam ekran modal ───────────────────────── */}
      <Modal
        visible={fullscreen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setFullscreen(false)}
      >
        <View style={styles.blurContainer}>
          <TouchableOpacity
            style={styles.blurContainer}
            onPress={() => setFullscreen(false)}
            activeOpacity={1}
          >
            <Image
              source={{ uri: fullPhoto.url }}
              style={styles.fullscreenPhoto}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

// ── Helpers ───────────────────────────────────────────────
function formatLikes(count) {
  if (!count) return "0";
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return String(count);
}

function formatDate(dateStr) {
  if (!dateStr) return null;
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return null;
  }
}

// ── Styles ────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark100,
  },

  // Fotoğraf
  photoWrapper: {
    width,
    backgroundColor: Colors.dark300,
    position: "relative",
  },
  photo: {
    ...StyleSheet.absoluteFillObject,
  },
  topGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  backBtn: {
    position: "absolute",
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.dark100_85,
    alignItems: "center",
    justifyContent: "center",
  },
  shareBtn: {
    position: "absolute",
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.dark100_85,
    alignItems: "center",
    justifyContent: "center",
  },

  // Kart
  card: {
    backgroundColor: Colors.dark100,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    padding: 24,
    paddingBottom: 80,
    minHeight: 300,
  },

  // Tam ekran ipucu
  fullscreenHint: {
    position: "absolute",
    bottom: 30,
    right: 12,
    backgroundColor: Colors.dark100_85,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  fullscreenHintText: {
    color: Colors.neutral300,
    fontSize: 10,
    fontWeight: "500",
  },

  // Tam ekran modal
  blurContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.92)",
  },
  fullscreenPhoto: {
    width,
    height: "100%",
  },

  // Fotoğrafçı
  photographerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  avatarWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: Colors.dark500,
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  avatarFallback: {
    width: "100%",
    height: "100%",
    backgroundColor: Colors.teal400_15,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    color: Colors.teal400,
    fontSize: 18,
    fontWeight: "700",
  },
  photographerInfo: {
    flex: 1,
    gap: 2,
  },
  photographerName: {
    color: Colors.neutral100,
    fontSize: 16,
    fontWeight: "700",
  },
  photographerUsername: {
    color: Colors.neutral300,
    fontSize: 13,
  },

  // Açıklama
  description: {
    color: Colors.neutral200,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 16,
  },

  // Meta
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 20,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  metaText: {
    color: Colors.neutral400,
    fontSize: 13,
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: Colors.dark500,
    marginBottom: 24,
  },

  // Aksiyonlar
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  actionBtn: {
    alignItems: "center",
    gap: 8,
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  actionIconFavoriteActive: {
    backgroundColor: "rgba(248, 81, 73, 0.2)",
    borderWidth: 1.5,
    borderColor: Colors.red400,
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  actionIconFavorite: {
    backgroundColor: "rgba(248, 81, 73, 0.1)",
    borderColor: "rgba(248, 81, 73, 0.3)",
  },
  actionIconCollection: {
    backgroundColor: Colors.teal400_15,
    borderColor: Colors.teal400_25,
  },
  actionIconDownload: {
    backgroundColor: Colors.blue100,
    borderColor: "rgba(88, 166, 255, 0.3)",
  },
  actionLabel: {
    color: Colors.neutral300,
    fontSize: 12,
    fontWeight: "600",
  },
  actionLabelCollected: {
    color: Colors.teal400,
  },
  actionLabelFavorited: {
    color: Colors.red400,
  },
  actionLabelDownloaded: {
    color: Colors.blue400,
  },
  actionIconDownloadDone: {
    backgroundColor: Colors.blue100,
    borderWidth: 1.5,
    borderColor: Colors.blue400,
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  actionIconCollected: {
    backgroundColor: Colors.teal400_15,
    borderColor: Colors.teal400,
    borderWidth: 1.5,
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
});
